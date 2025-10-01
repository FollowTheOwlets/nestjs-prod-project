import { Module } from '@nestjs/common';
import { ClientEventsModule } from '~src/events/modules/client-events/client-events.module';
import { CashierEventsModule } from './cashier-events/cashier-events.module';
import { OutboxEventDataModule } from '~src/data/modules/outbox-events/outbox-event-data.module';
import { SystemEventsModule } from './system-events/system-events.module';

@Module({
  imports: [
    ClientEventsModule,
    CashierEventsModule,
    {
      module: OutboxEventDataModule,
      global: true
    },
    SystemEventsModule
  ]
})
export class EventModulesModule {}
