import { Module } from '@nestjs/common';
import { AccountDisableLogicService } from './account-disable-logic.service';
import { PaymentDataModule } from '~src/data/modules/payment/payment-data.module';
import { AccountDataModule } from '~src/data/modules/account/account-data.module';
import { CreateActLogicModule } from '~src/logic/modules/create-act/create-act-logic.module';
import { ClientInfoDataModule } from '~src/data/modules/client-info/client-info-data.module';

@Module({
  imports: [PaymentDataModule, AccountDataModule, CreateActLogicModule, ClientInfoDataModule],
  providers: [AccountDisableLogicService],
  exports: [AccountDisableLogicService]
})
export class AccountDisableLogicModule {}
