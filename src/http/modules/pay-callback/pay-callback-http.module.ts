import { Module } from '@nestjs/common';
import { PayCallbackHttpService } from './pay-callback-http.service';
import { PayCallbackHttpController } from './pay-callback-http.controller';
import { PaymentDataModule } from '~src/data/modules/payment/payment-data.module';

@Module({
  imports: [PaymentDataModule],
  providers: [PayCallbackHttpService],
  controllers: [PayCallbackHttpController]
})
export class PayCallbackHttpModule {}
