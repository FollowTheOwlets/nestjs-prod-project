import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn
} from 'typeorm';
import { AccountState } from '~src/data/modules/account/enum/account-state';
import { AccountType } from '~src/data/modules/account/enum/account-type';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';

@Entity({
  name: 'account_entity',
  schema: process.env.PG_SCHEMA
})
export class AccountEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'numeric' })
  cost: number;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'smallint', enum: AccountState })
  state: AccountState;

  @Column({ type: 'smallint', enum: AccountType })
  type: AccountType;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => PaymentEntity, (p) => p.account)
  payments: PaymentEntity[];

  @ManyToOne(() => ClientInfoEntity, (client) => client.accounts, { onDelete: 'CASCADE' })
  @JoinColumn([
    { name: 'client_phone', referencedColumnName: 'phone' },
    { name: 'retail_point', referencedColumnName: 'retailPoint' },
    { name: 'loyalty_program', referencedColumnName: 'loyaltyProgram' }
  ])
  client: ClientInfoEntity;
}
