import { Module } from '@nestjs/common';
import { SystemEventsConsumer } from '~src/events/modules/system-events/system-events.consumer';
import { CreateOfferLogicModule } from '~src/logic/modules/create-offer/create-offer-logic.module';

@Module({
  imports: [CreateOfferLogicModule],
  providers: [SystemEventsConsumer]
})
export class SystemEventsModule {}
