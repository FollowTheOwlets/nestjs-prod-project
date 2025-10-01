import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { ActStatus } from '~src/data/modules/act/enum/act-status';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';

@Entity({
  name: 'act_entity',
  schema: process.env.PG_SCHEMA
})
export class ActEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'smallint', enum: ActStatus })
  status: ActStatus;

  @Column({ type: 'timestamp', name: 'sign_at', nullable: true })
  signAt?: Date | null;

  @CreateDateColumn({ name: 'given_at' })
  givenAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => PaymentEntity, (p) => p.act)
  payments: PaymentEntity[];
}
