import { Injectable } from '@nestjs/common';
import { AbstractScheduler } from '~src/schedule/abstract/abstract.scheduler';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';
import { OutboxEventDataService } from '~src/data/modules/outbox-events/outbox-event-data.service';
import { OutboxEventEntity } from '~src/data/modules/outbox-events/entities/outbox-event.entity';

@Injectable()
export class OutboxScheduler extends AbstractScheduler {
  constructor(
    private readonly outboxEventDataService: OutboxEventDataService,
    private readonly eventEmitter: OutboxEmitter
  ) {
    super();
  }

  /**
   * обработка ошибочных events
   */
  async handleErrorEvents() {
    const limit = this.config.getOrThrow<number>('schedule.outbox-events.events-limit');
    const events = await this.outboxEventDataService.findAllNotProcessedEvents(limit);
    events.forEach((entity: OutboxEventEntity) => {
      this.eventEmitter.emit(entity.eventType, entity.args, entity.uuid);
    });
  }

  schedulers(): Record<string, () => Promise<void>> {
    return {
      'schedule.outbox-events': () => this.handleErrorEvents()
    };
  }
}
