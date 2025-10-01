import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';

@Entity({
  name: 'client_ip_info_entity',
  schema: process.env.PG_SCHEMA
})
export class ClientIpInfoEntity {
  // составной PK и FK -> client_info_entity
  @PrimaryColumn({ type: 'varchar' })
  phone: string;

  @PrimaryColumn({ name: 'retail_point', type: 'text' })
  retailPoint: string;

  @PrimaryColumn({ name: 'loyalty_program', type: 'text' })
  loyaltyProgram: string;

  // Реквизиты ИП
  @Column({ name: 'entity_form', type: 'varchar', length: 8, default: () => `'ИП'` })
  entityForm: string; // по умолчанию "ИП"

  @Column({ name: 'full_name', type: 'varchar' })
  fullName: string;

  @Column({ name: 'inn', type: 'char', length: 12 })
  inn: string;

  @Column({ name: 'ogrnip', type: 'char', length: 15 })
  ogrnip: string;

  @Column({ name: 'registration_address', type: 'varchar' })
  registrationAddress: string;

  @Column({ name: 'settlement_account', type: 'char', length: 20 })
  settlementAccount: string;

  @Column({ name: 'bank_bik', type: 'char', length: 9 })
  bankBik: string;

  @Column({ name: 'bank_name', type: 'varchar' })
  bankName: string;

  @Column({ name: 'correspondent_account', type: 'char', length: 20 })
  correspondentAccount: string;

  @OneToOne(() => ClientInfoEntity, (client) => client.ipInfo, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  })
  @JoinColumn([
    { name: 'phone', referencedColumnName: 'phone' },
    { name: 'retail_point', referencedColumnName: 'retailPoint' },
    { name: 'loyalty_program', referencedColumnName: 'loyaltyProgram' }
  ])
  client: ClientInfoEntity;
}
