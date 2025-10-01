import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';

@Entity({
  name: 'client_ul_info_entity',
  schema: process.env.PG_SCHEMA
})
export class ClientUlInfoEntity {
  // составной PK и FK -> client_info_entity
  @PrimaryColumn({ type: 'varchar' })
  phone: string;

  @PrimaryColumn({ name: 'retail_point', type: 'text' })
  retailPoint: string;

  @PrimaryColumn({ name: 'loyalty_program', type: 'text' })
  loyaltyProgram: string;

  // Реквизиты ЮЛ
  @Column({ name: 'entity_form', type: 'varchar', length: 32 })
  entityForm: string; // ООО, ПАО и т.д.

  @Column({ name: 'full_name', type: 'varchar' })
  fullName: string;

  @Column({ name: 'inn', type: 'char', length: 10 })
  inn: string;

  @Column({ name: 'kpp', type: 'char', length: 9 })
  kpp: string;

  @Column({ name: 'ogrn', type: 'char', length: 13 })
  ogrn: string;

  @Column({ name: 'legal_address', type: 'varchar', length: 512 })
  legalAddress: string;

  @Column({ name: 'signer_position', type: 'varchar' })
  signerPosition: string;

  @Column({ name: 'signer_fio', type: 'varchar' })
  signerFio: string;

  @Column({ name: 'acting_on', type: 'text' })
  actingOn: string; // Устав, доверенность и т.п.

  @Column({ name: 'settlement_account', type: 'char', length: 20 })
  settlementAccount: string;

  @Column({ name: 'bank_bik', type: 'char', length: 9 })
  bankBik: string;

  @Column({ name: 'bank_name', type: 'varchar' })
  bankName: string;

  @Column({ name: 'correspondent_account', type: 'char', length: 20 })
  correspondentAccount: string;

  @OneToOne(() => ClientInfoEntity, (client) => client.ulInfo, {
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
