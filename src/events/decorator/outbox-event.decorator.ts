import { OutboxEventDataService } from '~src/data/modules/outbox-events/outbox-event-data.service';
import { DateUtils } from '~src/utils/date.utils';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { WithOutboxEventsBase } from '~src/events/base/with-outbox-events-base';
import { copyMetadataFromFunctionToFunction } from '~src/telemetry/trace/utils/opentelemetry.utils';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { ServiceEvent } from '~src/events/types/service.event';
import { AxiosError } from 'axios';
import { ProcessStatus } from '~src/data/modules/outbox-events/enum/process-status';

/**
 * Декоратор, который оборачивает тело метода:
 *   1) Перед исполнением вызывает upsert() в OutboxEventDataService
 *   2) После успешного выполнения ставит processedAt
 *   3) При ошибке инкрементирует retryCount и, при необходимости, выключает disabled
 *
 * Предполагается, что данный метод-обработчик принимает ровно один аргумент:
 * объект типа ServiceEvent<…>, у которого есть поля { event: string, args: any, outboxUUID?: string }.
 *
 * А также что у класса, в котором вы используете декоратор, есть публичные поля:
 *   - outboxEventDataService: OutboxEventDataService
 *   - configService: ConfigService
 *   - logger: Logger
 *
 * Синтаксис: \
 *   **\@OutboxEvent() \
 *   async handleMyEvent(event: ServiceEvent<PayloadType>) { … }**
 */
export function OutboxEvent() {
  return function (target: object, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalFunction = descriptor.value;
    const wrappedFunction = async function PropertyDescriptor(...methodArgs: unknown[]) {
      const serviceEvent = methodArgs[0] as ServiceEvent<EVENTS>;
      const eventName = serviceEvent.event;
      const payload = serviceEvent.args;
      const outboxUUID = serviceEvent.outboxUUID;

      const base = this as WithOutboxEventsBase;
      const outboxService: OutboxEventDataService = base.outboxEventDataService;
      const configService: ConfigService = base.config;
      const logger: Logger = base.logger;

      if (!outboxService || !configService || !logger) {
        throw new Error(
          `OutboxEvent decorator error: класс ${target.constructor.name} ` +
            `должен иметь публичные поля outboxEventDataService, configService, logger`
        );
      }

      // 2. Upsert (создаём или находим) запись в outbox_events
      const saved = await outboxService
        .findOrCreateAndProcessing({
          uuid: outboxUUID,
          eventType: eventName,
          args: payload
        })
        .catch((err) => {
          logger.error(
            `[OutboxEvent] Не удалось создать/найти запись для события ${eventName}: ${err.message}`
          );
          throw err;
        });

      try {
        logger.debug(`[EVENT] "${serviceEvent.event}" | eventUUID = ${serviceEvent.outboxUUID}`);
        const result = originalFunction.apply(this, [serviceEvent.args]);
        if (result instanceof Promise) {
          await result;
        }

        saved.processedAt = DateUtils.today();

        return result;
      } catch (handlerErr) {
        logger.error(
          `[OutboxEvent] Попытка: [${saved.retryCount + 1}]. Ошибка в обработчике события ${eventName}`
        );

        saved.retryCount++;
        saved.error =
          handlerErr instanceof AxiosError &&
          handlerErr.response?.data &&
          JSON.stringify(handlerErr.response?.data).length < 1000
            ? handlerErr.response?.data || handlerErr
            : JSON.stringify(handlerErr).slice(0, 1000);

        const maxRetries = configService.getOrThrow<number>('service.outbox.max-retry-count');
        if (saved.retryCount >= maxRetries) {
          saved.disabled = true;
        }
        throw handlerErr;
      } finally {
        saved.status = ProcessStatus.COMPLETED;
        await outboxService.upsert(saved);
      }
    };
    descriptor.value = wrappedFunction;

    copyMetadataFromFunctionToFunction(originalFunction, wrappedFunction);
  };
}
