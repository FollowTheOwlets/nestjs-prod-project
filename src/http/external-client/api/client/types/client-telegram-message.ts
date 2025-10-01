import { EVENTS } from '~src/data/modules/outbox-events/enum/events';

export class ClientTelegramMessage {
  event_type: EVENTS;
  phone: string;
  loyalty_program: string;
  retail_point: string;
  text: string;
}
