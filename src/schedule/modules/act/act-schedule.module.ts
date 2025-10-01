import { Module } from '@nestjs/common';
import { ActScheduler } from './act.scheduler';
import { ActDataModule } from '~src/data/modules/act/act-data.module';
import { CreateActLogicModule } from '~src/logic/modules/create-act/create-act-logic.module';
import { OfferIndexDataModule } from '~src/data/modules/offer-index/offer-index-data.module';
import { PaymentDataModule } from '~src/data/modules/payment/payment-data.module';

@Module({
  imports: [ActDataModule, CreateActLogicModule, OfferIndexDataModule, PaymentDataModule],
  providers: [ActScheduler]
})
export class ActScheduleModule {}
