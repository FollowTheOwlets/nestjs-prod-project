import { Module } from '@nestjs/common';
import { CreateOfferLogicService } from './create-offer-logic.service';
import { RetailConfigDataModule } from '~src/data/modules/retail-config/retail-config-data.module';
import { OfferIndexDataModule } from '~src/data/modules/offer-index/offer-index-data.module';
import { PdfModule } from '~src/logic/modules/pdf/pdf.module';

@Module({
  imports: [RetailConfigDataModule, OfferIndexDataModule, PdfModule],
  providers: [CreateOfferLogicService],
  exports: [CreateOfferLogicService]
})
export class CreateOfferLogicModule {}
