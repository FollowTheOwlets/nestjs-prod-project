import { Inject, Injectable } from '@nestjs/common';
import { OutboxEventEntity } from '~src/data/modules/outbox-events/entities/outbox-event.entity';
import { In, IsNull, Raw, Repository } from 'typeorm';
import { OUTBOX_EVENT_REPO_INJECT_KEY } from '~src/data/modules/outbox-events/provider/outbox-event-repository.provider';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { ProcessStatus } from '~src/data/modules/outbox-events/enum/process-status';

@Injectable()
export class OutboxEventDataService {
  constructor(
    @Inject(OUTBOX_EVENT_REPO_INJECT_KEY)
    private readonly repository: Repository<OutboxEventEntity>
  ) {}

  @Trace('OutboxEventDataService.upsert')
  async upsert(partial: Partial<OutboxEventEntity>): Promise<OutboxEventEntity> {
    const entity = this.repository.create(partial);
    return await this.repository.save(entity);
  }

  @Trace('OutboxEventDataService.findOrCreateAndProcessing')
  async findOrCreateAndProcessing(partial: Partial<OutboxEventEntity>): Promise<OutboxEventEntity> {
    const entity = await this.repository.findOne({
      where: {
        uuid: partial.uuid
      }
    });

    if (entity) {
      entity.status = ProcessStatus.PROCESSING;
      return await this.repository.save(entity);
    }

    return this.upsert({
      ...partial,
      status: ProcessStatus.PROCESSING
    });
  }

  @Trace('OutboxEventDataService.findAllNotProcessedEvents')
  async findAllNotProcessedEvents(limit: number): Promise<OutboxEventEntity[]> {
    return this.repository.find({
      where: [
        {
          processedAt: IsNull(),
          disabled: false,
          status: In([ProcessStatus.COMPLETED, ProcessStatus.CREATED])
        },
        {
          processedAt: IsNull(),
          disabled: false,
          status: ProcessStatus.PROCESSING,
          updatedAt: Raw((alias) => `${alias} < now() - interval '1 hour'`)
        }
      ],
      order: { createdAt: 'ASC' },
      take: limit
    });
  }
}
