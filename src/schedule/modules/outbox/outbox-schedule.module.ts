import { Module } from '@nestjs/common';
import { OutboxScheduler } from './outbox.scheduler';
import { OutboxEventDataModule } from '~src/data/modules/outbox-events/outbox-event-data.module';

@Module({
  imports: [OutboxEventDataModule],
  providers: [OutboxScheduler]
})
export class OutboxScheduleModule {}
