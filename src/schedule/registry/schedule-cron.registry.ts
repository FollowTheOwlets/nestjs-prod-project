import { Injectable, Logger } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { CronConfig } from '~src/schedule/registry/config/cron.config';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ScheduleCronRegistry {
  constructor(
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly logger: Logger,
    private readonly config: ConfigService
  ) {}

  async register(confKey: string, callback: () => void) {
    try {
      const cronConfig: CronConfig = this.config.getOrThrow<CronConfig>(confKey);
      const job = new CronJob(cronConfig.cronTime, () => {
        this.logger.debug(`Начало действия по расписанию ${cronConfig.name}.`);
        callback();
        this.logger.debug(`Конец действия по расписанию ${cronConfig.name}.`);
      });
      this.schedulerRegistry.addCronJob(cronConfig.name, job);
      job.start();

      this.logger.log(`Действие по расписанию ${cronConfig.name} зарегистрировано`);
    } catch (e) {
      this.logger.error(`Действие по расписанию ${confKey} не зарегистрировано`, e);
    }
  }
}
