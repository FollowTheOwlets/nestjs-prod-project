import { Module } from '@nestjs/common';
import { ActDataService } from './act-data.service';
import actRepositoryProvider from '~src/data/modules/act/provider/act-repository.provider';
import { PostgresqlModule } from '~src/data/storages/postgresql/postgresql.module';
import { S3Module } from '~src/data/storages/s3/s3.module';
import { ActS3DataService } from '~src/data/modules/act/act-s3-data.service';

@Module({
  imports: [PostgresqlModule, S3Module],
  providers: [ActDataService, ActS3DataService, actRepositoryProvider],
  exports: [ActDataService, ActS3DataService]
})
export class ActDataModule {}
