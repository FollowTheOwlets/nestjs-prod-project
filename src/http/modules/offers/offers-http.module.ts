import { Module } from '@nestjs/common';
import { OffersHttpService } from './offers-http.service';
import { OffersHttpController } from './offers-http.controller';
import { ClientInfoDataModule } from '~src/data/modules/client-info/client-info-data.module';
import { OfferIndexDataModule } from '~src/data/modules/offer-index/offer-index-data.module';
import { RetailConfigDataModule } from '~src/data/modules/retail-config/retail-config-data.module';
import { CreateOfferLogicModule } from '~src/logic/modules/create-offer/create-offer-logic.module';
import { AccountDisableLogicModule } from '~src/logic/modules/account-desable/account-disable-logic.module';

@Module({
  imports: [
    ClientInfoDataModule,
    OfferIndexDataModule,
    RetailConfigDataModule,
    CreateOfferLogicModule,
    AccountDisableLogicModule
  ],
  controllers: [OffersHttpController],
  providers: [OffersHttpService]
})
export class OffersHttpModule {}
