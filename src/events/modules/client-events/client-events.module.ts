import { Module } from '@nestjs/common';
import { ClientEventsConsumer } from './client-events.consumer';
import { ExternalHttpClientModule } from '~src/http/external-client/external-http-client.module';
import { ActDataModule } from '~src/data/modules/act/act-data.module';
import { PaymentDataModule } from '~src/data/modules/payment/payment-data.module';
import { OutboxEventDataModule } from '~src/data/modules/outbox-events/outbox-event-data.module';
import { ClientMessageFactory } from '~src/events/modules/client-events/factory/client-message.factory';
import { RetailConfigDataModule } from '~src/data/modules/retail-config/retail-config-data.module';

@Module({
  imports: [
    ExternalHttpClientModule,
    OutboxEventDataModule,
    ActDataModule,
    PaymentDataModule,
    RetailConfigDataModule
  ],
  providers: [ClientEventsConsumer, ClientMessageFactory]
})
export class ClientEventsModule {}
