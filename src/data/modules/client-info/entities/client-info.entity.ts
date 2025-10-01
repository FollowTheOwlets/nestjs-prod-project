import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryColumn
} from 'typeorm';
import { v4 as uuidV4 } from 'uuid';
import { AccountEntity } from '~src/data/modules/account/entities/account.entity';
import { OfferIndexEntity } from '~src/data/modules/offer-index/entities/offer-index.entity';
import { ClientFlInfoEntity } from './client-fl-info.entity';
import { ClientUlInfoEntity } from './client-ul-info.entity';
import { ClientIpInfoEntity } from './client-ip-info.entity';

export enum ClientInfoType {
  FL = 'FL',
  UL = 'UL',
  IP = 'IP'
}

@Entity({ name: 'client_info_entity', schema: process.env.PG_SCHEMA })
export class ClientInfoEntity {
  @PrimaryColumn({ type: 'varchar' })
  phone: string;

  @PrimaryColumn({ name: 'retail_point', type: 'text' })
  retailPoint: string;

  @PrimaryColumn({ name: 'loyalty_program', type: 'text' })
  loyaltyProgram: string;

  /** Скрытый стабильный идентификатор клиента (UUID v4) */
  @Column({
    name: 'uuid',
    type: 'uuid',
    unique: true
    // ВАЖНО: тут НЕ ставим default, генерим в @BeforeInsert()
  })
  uuid: string;

  @BeforeInsert()
  ensureUuid() {
    if (!this.uuid) this.uuid = uuidV4();
  }

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({
    name: 'account_type',
    type: 'enum',
    enum: ClientInfoType,
    enumName: 'client_account_type'
  })
  clientType: ClientInfoType;

  @OneToMany(() => AccountEntity, (a) => a.client)
  accounts: AccountEntity[];

  @OneToMany(() => OfferIndexEntity, (offer) => offer.client)
  offers: OfferIndexEntity[];

  @OneToOne(() => ClientFlInfoEntity, (fl) => fl.client, { cascade: false })
  flInfo?: ClientFlInfoEntity;

  @OneToOne(() => ClientUlInfoEntity, (ul) => ul.client, { cascade: false })
  ulInfo?: ClientUlInfoEntity;

  @OneToOne(() => ClientIpInfoEntity, (ip) => ip.client, { cascade: false })
  ipInfo?: ClientIpInfoEntity;
}
