import { DataSource } from 'typeorm';
import { OutboxEventEntity } from '~src/data/modules/outbox-events/entities/outbox-event.entity';

export const OUTBOX_EVENT_REPO_INJECT_KEY = 'OUTBOX_EVENT_REPOSITORY';

export default {
  provide: OUTBOX_EVENT_REPO_INJECT_KEY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(OutboxEventEntity),
  inject: [DataSource]
};
