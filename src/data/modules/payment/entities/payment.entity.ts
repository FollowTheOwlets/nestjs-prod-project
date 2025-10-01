import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  ValueTransformer
} from 'typeorm';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { AccountEntity } from '~src/data/modules/account/entities/account.entity';
import { ActEntity } from '~src/data/modules/act/entities/act.entity';

export class ColumnNumericTransformer implements ValueTransformer {
  to(value?: number): string | null {
    return value ? value.toString() : null;
  }

  from(value?: string): number | null {
    return value ? parseFloat(value) : null;
  }
}

@Entity({
  name: 'payment_of_account_entity',
  schema: process.env.PG_SCHEMA
})
export class PaymentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => AccountEntity)
  @JoinColumn({ name: 'account_id' })
  account: AccountEntity;

  @ManyToOne(() => ActEntity, (act) => act.payments, { nullable: true })
  @JoinColumn({ name: 'act_id' })
  act: ActEntity;

  @Column({ type: 'timestamp', name: 'planned_date' })
  plannedDate: Date;

  @Column({ type: 'numeric', transformer: new ColumnNumericTransformer() })
  cost: number;

  @Column({ type: 'smallint', enum: PaymentStatus })
  status: PaymentStatus;

  @Column({ type: 'int', name: 'payment_number' })
  paymentNumber: number;

  @Column({ type: 'timestamp', name: 'payment_at', nullable: true })
  paymentAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
