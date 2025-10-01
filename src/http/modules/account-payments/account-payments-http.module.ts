import { Module } from '@nestjs/common';
import { AccountPaymentsHttpController } from './account-payments-http.controller';
import { AccountPaymentsHttpService } from './account-payments-http.service';
import { AccountDataModule } from '~src/data/modules/account/account-data.module';
import { PaymentDataModule } from '~src/data/modules/payment/payment-data.module';
import { ClientInfoDataModule } from '~src/data/modules/client-info/client-info-data.module';
import { OfferIndexDataModule } from '~src/data/modules/offer-index/offer-index-data.module';
import { AccountDisableLogicModule } from '~src/logic/modules/account-desable/account-disable-logic.module';

@Module({
  imports: [
    AccountDataModule,
    PaymentDataModule,
    ClientInfoDataModule,
    OfferIndexDataModule,
    AccountDisableLogicModule
  ],
  controllers: [AccountPaymentsHttpController],
  providers: [AccountPaymentsHttpService]
})
export class AccountPaymentsHttpModule {}
