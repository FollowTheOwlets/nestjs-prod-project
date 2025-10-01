import { OutboxEventDataService } from '~src/data/modules/outbox-events/outbox-event-data.service';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { WithOutboxEventsBase } from '~src/events/base/with-outbox-events-base';
import { copyMetadataFromFunctionToFunction } from '~src/telemetry/trace/utils/opentelemetry.utils';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { ServiceEvent } from '~src/events/types/service.event';

export function WithoutOutbox() {
  return function (target: object, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalFunction = descriptor.value;
    const wrappedFunction = async function PropertyDescriptor(...methodArgs: unknown[]) {
      const serviceEvent = methodArgs[0] as ServiceEvent<EVENTS>;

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

      logger.debug(`[EVENT] "${serviceEvent.event}" | eventUUID = ${serviceEvent.outboxUUID}`);
      const result = originalFunction.apply(this, [serviceEvent.args]);
      if (result instanceof Promise) {
        await result;
      }

      return result;
    };
    descriptor.value = wrappedFunction;

    copyMetadataFromFunctionToFunction(originalFunction, wrappedFunction);
  };
}
