import { Module } from '@nestjs/common';
import { OfferIndexDataService } from './offer-index-data.service';
import { PostgresqlModule } from '~src/data/storages/postgresql/postgresql.module';
import offerIndexProvider from '~src/data/modules/offer-index/provider/offer-index.provider';
import { OfferS3DataService } from '~src/data/modules/offer-index/offer-s3-data.service';
import { S3Module } from '~src/data/storages/s3/s3.module';
import { RetailConfigDataModule } from '~src/data/modules/retail-config/retail-config-data.module';

@Module({
  imports: [PostgresqlModule, S3Module, RetailConfigDataModule],
  providers: [OfferIndexDataService, OfferS3DataService, offerIndexProvider],
  exports: [OfferIndexDataService, OfferS3DataService]
})
export class OfferIndexDataModule {}
