import { Global, Module } from '@nestjs/common';
import { ScheduleCronRegistry } from '~src/schedule/registry/schedule-cron.registry';
import { ScheduleModule } from '@nestjs/schedule';

@Global()
@Module({
  imports: [ScheduleModule.forRoot({ cronJobs: true })],
  providers: [ScheduleCronRegistry],
  exports: [ScheduleCronRegistry]
})
export class ScheduleRegistryModule {}
