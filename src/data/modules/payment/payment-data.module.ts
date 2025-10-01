import { Module } from '@nestjs/common';
import { PaymentDataService } from './payment-data.service';
import { PostgresqlModule } from '~src/data/storages/postgresql/postgresql.module';
import paymentRepositoryProvider from '~src/data/modules/payment/provider/payment-repository.provider';
import { PaymentWithJoinService } from '~src/data/modules/payment/services/payment-with-join.service';

@Module({
  imports: [PostgresqlModule],
  providers: [PaymentDataService, PaymentWithJoinService, paymentRepositoryProvider],
  exports: [PaymentDataService]
})
export class PaymentDataModule {}
