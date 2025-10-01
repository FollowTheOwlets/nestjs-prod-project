import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthcheckHttpController } from './healthcheck-http.controller';
import { PostgresqlModule } from '~src/data/storages/postgresql/postgresql.module';

@Module({
  imports: [TerminusModule, PostgresqlModule],
  controllers: [HealthcheckHttpController]
})
export class HealthcheckHttpModule {}
