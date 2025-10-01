import { Inject, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ScheduleCronRegistry } from '~src/schedule/registry/schedule-cron.registry';
import { TRACERS } from '~src/telemetry/trace/const/const';
import { context, Span, trace } from '@opentelemetry/api';
import { TraceService } from '~src/telemetry/trace/trace.service';

export abstract class AbstractScheduler implements OnModuleInit {
  @Inject()
  private readonly scheduleCronRegistry: ScheduleCronRegistry;
  @Inject()
  private readonly traceService: TraceService;
  @Inject()
  protected readonly logger: Logger;
  @Inject()
  protected readonly config: ConfigService;

  /**
   * Метод должен вернуть словарь с ключами конфигурации и лямбдой для вызова
   * Все они будут зарегистрированы как обработчики по расписанию \
   * \
   * Пример комфига: \
   * **cronTime**: '* 1 * * * *' \
   * **name**: 'SendPlannedClientPayments'
   */
  abstract schedulers(): Record<string, () => Promise<void>>;

  onModuleInit(): void {
    const schedulers = this.schedulers();
    Object.keys(schedulers).map((key) => {
      this.scheduleCronRegistry.register(key, () => {
        return this.traceService
          .getTracer(TRACERS.SCHEDULER)
          .startActiveSpan(`Scheduler ${key}`, (span: Span) => {
            trace.setSpan(context.active(), span);
            schedulers[key]()
              .catch((err: Error) => {
                const message = JSON.stringify(err);
                this.logger.error(`[SCHEDULER ${key}]: ${message.slice(0, 1000)}`);
                this.traceService.recordException(err, span);
              })
              .finally(() => {
                span.end();
              });
          });
      });
    });
  }
}
