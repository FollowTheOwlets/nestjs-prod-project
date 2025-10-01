import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { EmitArgs } from '~src/events/types/emit-args';

export interface ServiceEvent<T extends EVENTS> {
  outboxUUID: string;
  event: T;
  args: EmitArgs[T];
}
