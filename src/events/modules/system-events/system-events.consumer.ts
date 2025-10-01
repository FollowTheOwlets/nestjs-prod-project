import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { WithOutboxEventsBase } from '~src/events/base/with-outbox-events-base';
import { OutboxEvent } from '~src/events/decorator/outbox-event.decorator';
import { EmitArgs } from '~src/events/types/emit-args';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { CreateOfferLogicService } from '~src/logic/modules/create-offer/create-offer-logic.service';

@Injectable()
export class SystemEventsConsumer extends WithOutboxEventsBase {
  constructor(private readonly createOfferLogicService: CreateOfferLogicService) {
    super();
  }

  @OnEvent(EVENTS.SYSTEM_GENERATE_OFFER, { async: true })
  @Trace('EVENT: SystemEventsConsumer.handleGenerateOffer', { root: true })
  @OutboxEvent()
  async handleGenerateOffer({ client, offerIndex }: EmitArgs[EVENTS.SYSTEM_GENERATE_OFFER]) {
    await this.createOfferLogicService.generateOfferDocument(client, offerIndex!);
  }
}
