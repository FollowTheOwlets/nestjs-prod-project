import { Module } from '@nestjs/common';
import { CreateActLogicService } from './create-act-logic.service';
import { ActDataModule } from '~src/data/modules/act/act-data.module';
import { OfferIndexDataModule } from '~src/data/modules/offer-index/offer-index-data.module';
import { PdfModule } from '~src/logic/modules/pdf/pdf.module';
import { ClientInfoDataModule } from '~src/data/modules/client-info/client-info-data.module';

@Module({
  imports: [ActDataModule, ClientInfoDataModule, OfferIndexDataModule, PdfModule],
  providers: [CreateActLogicService],
  exports: [CreateActLogicService]
})
export class CreateActLogicModule {}
