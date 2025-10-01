import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { v4 as uuidV4 } from 'uuid';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { EmitArgs } from '~src/events/types/emit-args';

@Injectable()
export class OutboxEmitter {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  public emit<K extends EVENTS>(event: K, args: EmitArgs[K], outboxUUID: string = uuidV4()): void {
    this.eventEmitter.emit(event, {
      event,
      args,
      outboxUUID
    });
  }
}
