import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { EmitArgs } from '~src/events/types/emit-args';
import { ProcessStatus } from '~src/data/modules/outbox-events/enum/process-status';

@Entity({
  name: 'outbox_events',
  schema: process.env.PG_SCHEMA
})
@Index('IDX_OUTBOX_EVENTS_PROCESSED_AT', ['processedAt'])
export class OutboxEventEntity {
  @PrimaryColumn({ type: 'uuid', name: 'uuid' })
  uuid: string;

  @Column({ name: 'event_type', type: 'varchar', nullable: false })
  eventType: EVENTS;

  @Column({ name: 'args', type: 'jsonb', nullable: false })
  args: EmitArgs[EVENTS];

  @CreateDateColumn({ name: 'created_at', type: 'timestamp', default: () => 'now()' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', default: () => 'now()' })
  updatedAt: Date;

  @Column({ name: 'processed_at', type: 'timestamp', nullable: true })
  processedAt?: Date | null;

  @Column({ name: 'error', type: 'jsonb', nullable: true })
  error?: unknown;

  @Column({ name: 'retry_count', type: 'integer', default: 0 })
  retryCount: number;

  @Column({ name: 'status', type: 'smallint', enum: ProcessStatus, default: ProcessStatus.CREATED })
  status: ProcessStatus;

  @Column({ name: 'disabled', type: 'boolean', default: false })
  disabled: boolean;
}
