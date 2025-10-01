import { EVENTS } from '~src/data/modules/outbox-events/enum/events';

export class CashierTelegramMessage {
  event_type: EVENTS;
  retail_point: string;
  loyalty_program: string;
  text: string;
}
