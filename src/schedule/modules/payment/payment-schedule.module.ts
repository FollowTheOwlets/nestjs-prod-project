import { Module } from '@nestjs/common';
import { ClientPaymentScheduler } from './client-payment.scheduler';
import { PaymentDataModule } from '~src/data/modules/payment/payment-data.module';
import { CashierPaymentScheduler } from '~src/schedule/modules/payment/cashier-payment.scheduler';

@Module({
  imports: [PaymentDataModule],
  providers: [ClientPaymentScheduler, CashierPaymentScheduler]
})
export class PaymentScheduleModule {}
