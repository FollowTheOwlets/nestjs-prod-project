import { Module } from '@nestjs/common';
import { ActHttpService } from './act-http.service';
import { ActHttpController } from './act-http.controller';
import { ActDataModule } from '~src/data/modules/act/act-data.module';
import { PaymentDataModule } from '~src/data/modules/payment/payment-data.module';
import { ClientInfoDataModule } from '~src/data/modules/client-info/client-info-data.module';
import { PdfModule } from '~src/logic/modules/pdf/pdf.module';
import { OfferIndexDataModule } from '~src/data/modules/offer-index/offer-index-data.module';
import { CreateActLogicModule } from '~src/logic/modules/create-act/create-act-logic.module';

@Module({
  imports: [
    ActDataModule,
    CreateActLogicModule,
    PaymentDataModule,
    ClientInfoDataModule,
    OfferIndexDataModule,
    PdfModule
  ],
  providers: [ActHttpService],
  controllers: [ActHttpController]
})
export class ActHttpModule {}
