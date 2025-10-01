import { Module } from '@nestjs/common';
import { ActScheduleModule } from '~src/schedule/modules/act/act-schedule.module';
import { PaymentScheduleModule } from './payment/payment-schedule.module';
import { OutboxScheduleModule } from './outbox/outbox-schedule.module';
import { ScheduleRegistryModule } from '~src/schedule/registry/schedule-registry.module';

@Module({
  imports: [ActScheduleModule, PaymentScheduleModule, OutboxScheduleModule, ScheduleRegistryModule]
})
export class ScheduleModulesModule {}
