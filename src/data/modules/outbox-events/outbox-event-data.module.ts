import { Module } from '@nestjs/common';
import { OutboxEventDataService } from './outbox-event-data.service';
import { PostgresqlModule } from '~src/data/storages/postgresql/postgresql.module';
import outboxEventRepositoryProvider from '~src/data/modules/outbox-events/provider/outbox-event-repository.provider';

@Module({
  imports: [PostgresqlModule],
  providers: [OutboxEventDataService, outboxEventRepositoryProvider],
  exports: [OutboxEventDataService]
})
export class OutboxEventDataModule {}
