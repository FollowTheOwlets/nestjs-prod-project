import { Module } from '@nestjs/common';
import { CashierEventsConsumer } from './cashier-events.consumer';
import { ExternalHttpClientModule } from '~src/http/external-client/external-http-client.module';
import { PaymentDataModule } from '~src/data/modules/payment/payment-data.module';
import { CashierMessageFactory } from '~src/events/modules/cashier-events/factory/cashier-message.factory';
import { CreateOfferLogicModule } from '~src/logic/modules/create-offer/create-offer-logic.module';
import { ActDataModule } from '~src/data/modules/act/act-data.module';
import { AccountDataModule } from '~src/data/modules/account/account-data.module';

@Module({
  imports: [
    ExternalHttpClientModule,
    PaymentDataModule,
    CreateOfferLogicModule,
    ActDataModule,
    AccountDataModule
  ],
  providers: [CashierEventsConsumer, CashierMessageFactory]
})
export class CashierEventsModule {}
