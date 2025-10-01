import { Module } from '@nestjs/common';
import { DocTemplateDataService } from './doc-template-data.service';
import { S3Module } from '~src/data/storages/s3/s3.module';
import { RetailConfigDataModule } from '~src/data/modules/retail-config/retail-config-data.module';

@Module({
  imports: [S3Module, RetailConfigDataModule],
  providers: [DocTemplateDataService],
  exports: [DocTemplateDataService]
})
export class DocTemplateDataModule {}
