import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn
} from 'typeorm';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';

@Entity({
  name: 'offer_index',
  schema: process.env.PG_SCHEMA
})
export class OfferIndexEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'number_code' })
  numberCode: string;

  @Column({ name: 'loyalty_program' })
  loyaltyProgram: string;

  @Column({ name: 'retail_point' })
  retailPoint: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'client_phone' })
  clientPhone: string;

  @Column({ name: 'has_s3_save', type: 'boolean' })
  hasS3Save: boolean;

  @Column({ name: 'is_actual', type: 'boolean', default: true })
  isActual: boolean;

  @ManyToOne(() => ClientInfoEntity, (client) => client.offers, { onDelete: 'CASCADE' })
  @JoinColumn([
    { name: 'client_phone', referencedColumnName: 'phone' },
    { name: 'retail_point', referencedColumnName: 'retailPoint' },
    { name: 'loyalty_program', referencedColumnName: 'loyaltyProgram' }
  ])
  client: ClientInfoEntity;
}
