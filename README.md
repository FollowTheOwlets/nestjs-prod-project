# Содержание:

- [Архитектура](#архитектура)
    - [Архитектурная идея, легшая в основу реализации](#архитектурная-идея-легшая-в-основу-реализации)
    - [Принцип неблокирующей обработки сообщений](#принцип-неблокирующей-обработки-сообщений)
    - [Цикл Events](#цикл-events)
- [Реализация](#реализация)
    - [Основные слои приложения](#основные-слои-приложения)
        - [DataLayer](#DataLayer)
        - [EventsLayer](#EventsLayer)
        - [ScheduleLayer](#ScheduleLayer)
        - [HttpLayer](#HttpLayer)
    - [Outbox + Retry](#outbox--retry)
        - [Суть паттерна](#суть-паттерна)
        - [OutboxEmitter](#eventemitter2---outboxemitter)
    - [Собственная регистрация задач по расписанию](#собственная-регистрация-задач-по-расписанию)
    - [Особенности работы со временем](#особенности-работы-со-временем)
- [Env](#актуальный-пример-для-env-файла-по-адресу-configenv)
- [Словарь](#словарь)

---

# Архитектура

## Архитектурная идея, легшая в основу реализации:

![arch.png](asserts/main-arch.png)

## Принцип неблокирующей обработки сообщений:

**Результат отправки сообщения не блокирует результат работы БД**
![arch2.png](asserts/not-blocking-events-img.png)

## Цикл Events

![arch3.png](asserts/send-events-cicle.png)

---

# Реализация

## Основные слои приложения

![layers.png](asserts/ServiceLayers.png)

### [DataLayer](./src/data)

_Слой работы с состоянием данных в сторах._ Только в нем разрешено инжектировать репозитории.
Слой предназначен только для получения и изменения данных в сторах.
Непосредственно связан с [модулями хранилищ](./src/data/storages),
в которых в свою очередь находятся [миграции](./src/data/storages/postgresql/migrations)
и некоторые сервисы работы с хранилищами, например S3Service.

**Не может в себя внедрять зависимости других слоев**

### [EventsLayer](./src/events/modules)

_Слой обработки асинхронных событий отправленных из других модулей._
Внутри модуля реализован паттерн [Outbox + Retry](#outbox--retry).
Если нужно, чтобы Producer участвовал в паттерне, следует его унаследовать от
[WithOutboxEventsBase](./src/events/base/with-outbox-events-base.ts)
и пометить методы декоратором [OutboxEvent()](./src/events/decorator/outbox-event.decorator.ts).
Только помеченные методы будут работать согласно паттерну.

**Может внедрять зависимости из [DataLayer](#datalayer) и (если осторожно) [LogicLayer](#logiclayer)**

### [LogicLayer](./src/logic)

_Слой функциональностей, которые могут пригодиться в нескольких местах._
Нужен только чтобы не дублировать код. Считайте отдельные методы и функции

**Может внедрять зависимости из [DataLayer](#datalayer) и [EventsLayer](#eventsLayer)**

### [ScheduleLayer](./src/schedule/modules)

_Слой задач, запускаемых по расписанию._ Классы Scheduler,
которые регистрируют задачи, наследуются от AbstractScheduler ([]()).
Внутри абстракции уже
реализована [безопасная регистрация и обертка в будущий trace (Jaeger)](#собственная-регистрация-задач-по-расписанию).
Название задачи должно повторять пункт из [schedule конфига](./config/app.config.yaml).

**Может внедрять зависимости из [DataLayer](#datalayer), [LogicLayer](#logiclayer) и [EventsLayer](#eventsLayer)**

### [HttpLayer](./src/http/modules)

_Слой http контроллеров, принимающих входящие запросы._
Контроллеры реализованы согласно базовой документации
[NestJS](https://docs.nestjs.com/controllers)
и обернуты в декораторы для
[swagger](https://docs.nestjs.com/openapi/cli-plugin).
Внутри [HttpModule](./src/http/http.module.ts) подключен
[HttpExceptionFilter](./src/http/filter/http-exception.filter.ts) для унификации ответа об ошибке
и [TracingInterceptor](src/http/interceptors/tracing.interceptor.ts) для обертки методов контроллера в Span (Jaeger).
Используется два Middleware ([XRequestMiddleware](./src/http/middleware/x-request.middleware.ts) и
[RequestLogMiddleware](./src/http/middleware/request-log.middleware.ts)),
которые добавляют x-request-id и логируют краткую информацию о работе запроса.

**Может внедрять зависимости из [DataLayer](#datalayer), [LogicLayer](#logiclayer) и [EventsLayer](#eventsLayer)**

## Глобальные модули

1. [Telemetry](./src/telemetry) - телеметрия
   Стоит отметить аннотацию, поставляемую данным модулем:
    ```
        @Trace( name, spanOptions = { root: false }, { logInput, logOutput } = { logInput: false, logOutput: false })
    ```
   Для чего параметры:
    - Для создания нового трейса из спана установите `spanOptions = { root: true }`.
    - Для логирования входящих аргументов и результата выполнения метода установите
      `{ logInput, logOutput } = { logInput: true, logOutput: true }`.
2. [Config](./src/common/modules/config) - загрузка конфигурации из yaml файла и проверка на наличие обязательных полей
3. [Logging](./src/common/modules/logging) - настройка Logger для разных окружений

## Outbox + Retry

### Суть паттерна

![outbox.png](asserts/outbox.png)

**Паттерн состоит из следующих частей:**

- Создание или получение события (перед обработкой) из базы (таблица outbox_events).
- Обработка handler-методом.
- Постобработка:
    - В случае неуспешной обработки у события инкрементируется счетчик попыток и обновляется поле error,
      предназначенное для краткого описания ошибки.
      _В будущем событие будет перезапущено с помощью задачи по расписанию._
      В случае достижения максимального количества попыток происходит
      мягкое удаление _(disabled = true в таблице outbox_events)_
    - В случае успешного выполнения для сущности в таблице outbox_events будет обновлено поле processed_at.
- [UPSERT](#upsert) события в таблицу outbox_events.

**Конфиг:**

- [service.outbox.max-retry-count](./config/app.config.yaml)

### EventEmitter2 -> [OutboxEmitter](./src/events/emitter/outbox.emitter.ts)

Proxy нужен для внедрения некого аналога [ключа идемпотентности](#ключ-идемпотентности) (outboxUUID) для
реализации Retry.

При его использовании совместно с декоратором OutboxEvent() трансформация event внутри канала передачи от consumer до
producer будет выглядеть следующим образом:

1. Нативная отправка как и у EventEmitter2
    ```
      this.eventEmitter.emit(EVENTS.CLIENT_ACT_NEW, {
        act: entity,
        phone: client.phone,
        link
      });
    
    ```
2. Внутри outboxEventEmitter к вызову добавляется ключ идемпотентности и тип event
    ```
      public emit<K extends EVENTS>(event: K, args: EmitArgs[K], outboxUUID: string = uuidV4()): void {
          this.eventEmitter.emit(event, {
            event,
            args,
            outboxUUID
          });
      }
    ```
3. Внутри OutboxEvent() событие разбирается и дальше передается без ключа идемпотентности,
   который используется только внутри декоратора.
    ```
      const result = originalFunction.apply(this, [serviceEvent.args]);
    ```

4. Таким образом, метод принимает именно ту структуру аргументов, которая была отправлена первоначально.
    ```
      async handleActNew({ phone, act }: EmitArgs[EVENTS.CLIENT_ACT_NEW]) {
        await this.clientApi.sendMessage({
          data: {
            event_type: EVENTS.CLIENT_ACT_NEW,
            phone,
            text:
              'Теоретическое сообщение о созданном акте который надо подписать ' +
              act.id +
              act.payments.map((e) => e.id).join(', ')
          }
        });
        await this.actDataService.updateActStatus(act.id, ActStatus.WAIT);
      }
    ```

## Собственная регистрация задач по расписанию

Класс [AbstractScheduler](./src/schedule/abstract/abstract.scheduler.ts)
в связке с собственным [ScheduleCronRegistry](./src/schedule/registry/schedule-cron.registry.ts)
предоставляют уже **готовый механизм регистрации задач** и подключения трейсов (Jaeger).

Механизм регистрации:

```
  async register(confKey: string, callback: () => void) {
    try {
      const cronConfig: CronConfig = this.config.getOrThrow<CronConfig>(confKey);
      const job = new CronJob(cronConfig.cronTime, () => {
        this.logger.debug(`Начало действия по расписанию ${cronConfig.name}.`);
        callback();
        this.logger.debug(`Конец действия по расписанию ${cronConfig.name}.`);
      });
      this.schedulerRegistry.addCronJob(cronConfig.name, job);
      job.start();
    
      this.logger.log(`Действие по расписанию ${cronConfig.name} зарегистрировано`);
    } catch (e) {
      this.logger.error(`Действие по расписанию ${confKey} не зарегистрировано`, e);
    }
  }
```

Достаточно **переопределить метод schedulers** и указать названия полей в конфиге и методы обработки задач.
Пример:

```
  schedulers(): Record<string, () => Promise<void>> {
    return {
      'schedule.send-client-planned-payments': () => this.sendPlannedClientPayments(),
      'schedule.send-client-expire-payments': () => this.sendNotifiesAboutExpirePaymentsToClients()
    };
  }
```

**Данная реализация также предоставляет следующие возможности:**

- Уйти в будущем (при надобности) от установления расписания в формате Cron.
- Отключать и включать задачи через API
- Динамически изменять расписание задач.

---

## Особенности работы со временем

1. Все время **в систему** должно попадать **по Гранвичу** (timezone +0000).
2. **Выборка** по времени (например платежей) происходит **со смещением на 3 часа**.
   То есть например получение платежей **за 02 сентября** будет произведено начиная **с 21:00 01 сентября по 20:59 02**
   сентября.
   
**_Руководствуемся логикой, что если пользователь запланировал платеж в 16:00,
   то по гринвичу будет 13:00 и в сервис
   пришлют именно 13:00_**

----

# Актуальный пример для .env файла по адресу `./config/.env`

```dotenv
NODE_ENV=production
SERVICE_NAME=BillingNavigator
PORT=3000
HOST='http://localhost:3000'
IS_STEND=false

SWAGGER_TITLE=BillingNavigator
SWAGGER_DESC='Сервис для работы со счетами на оплату.'

PG_USERNAME=myuser
PG_PASSWORD=mypassword
PG_DATABASE=postgres
PG_SCHEMA=public
PG_PORT=5433
PG_HOST=localhost

PAY_HOST=...
PAY_SECRET=cd...=

PAY_LOYALTY_PROGRAM=st-web
PAY_RETAIL_POINT=129123
PAY_RETURN_URL=...
PAY_CALLBACK_HOST=...

CLIENT_HOST:...

CLIENT_PLANNED_PAYMENTS_CRON: 0 1/10 * * * *
CLIENT_EXPIRE_PAYMENTS_CRON: 0 1/30 * * * *
CASHIER_EXPIRE_PAYMENTS_CRON: 0 1/30 * * * *
OUTBOX_EVENTS_CRON: 0 1/10 * * * *

S3_REGION=ru-central1
S3_HOST=http://localhost:9000
S3_OFFERS_BUCKET=billing-navigator-offers
S3_ACCESS_KEY_ID=minioadmin
S3_SECRET_ACCESS_KEY_ID=minioadmin
S3_LINK_TIME_EXPIRE=60
```

# Словарь

##### UPSERT

ON CONFLICT DO UPDATE гарантирует атомарный результат команды INSERT или UPDATE;
при отсутствии внешних ошибок гарантируется один из двух этих исходов,
даже при большой параллельной активности. Эта операция также известна как UPSERT — «UPDATE или INSERT».

##### Ключ идемпотентности

Уникальный идентификатор, который используется для обеспечения идемпотентности операций в API,
то есть для предотвращения повторного выполнения одной и той же операции несколько раз.