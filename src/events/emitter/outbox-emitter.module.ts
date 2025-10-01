import { Global, Module } from '@nestjs/common';
import { OutboxEmitter } from './outbox.emitter';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Global()
@Module({
  imports: [EventEmitterModule.forRoot()],
  providers: [OutboxEmitter],
  exports: [OutboxEmitter]
})
export class OutboxEmitterModule {}
