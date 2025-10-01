import { Inject, Logger } from '@nestjs/common';
import { OutboxEventDataService } from '~src/data/modules/outbox-events/outbox-event-data.service';
import { ConfigService } from '@nestjs/config';

export class WithOutboxEventsBase {
  @Inject()
  public readonly outboxEventDataService: OutboxEventDataService;
  @Inject()
  public readonly logger: Logger;
  @Inject()
  public readonly config: ConfigService;
}
