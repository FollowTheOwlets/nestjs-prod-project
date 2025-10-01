import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { OfferIndexDataModule } from '~src/data/modules/offer-index/offer-index-data.module';
import { ActDataModule } from '~src/data/modules/act/act-data.module';
import { RetailConfigDataModule } from '~src/data/modules/retail-config/retail-config-data.module';

@Module({
  imports: [OfferIndexDataModule, ActDataModule, RetailConfigDataModule],
  controllers: [DocumentsController],
  providers: [DocumentsService]
})
export class DocumentsModule {}
