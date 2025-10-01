import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';

@Entity({
  name: 'client_fl_info_entity',
  schema: process.env.PG_SCHEMA
})
export class ClientFlInfoEntity {
  // составной PK и одновременно FK -> client_info_entity
  @PrimaryColumn({ type: 'varchar' })
  phone: string;

  @PrimaryColumn({ name: 'retail_point', type: 'text' })
  retailPoint: string;

  @PrimaryColumn({ name: 'loyalty_program', type: 'text' })
  loyaltyProgram: string;

  // персональные поля ФЛ (как в исходной таблице)
  @Column({ name: 'first_name', type: 'varchar' })
  firstName: string;

  @Column({ name: 'middle_name', type: 'varchar' })
  middleName: string;

  @Column({ name: 'last_name', type: 'varchar' })
  lastName: string;

  @Column({ name: 'birthday_date', type: 'varchar' })
  birthdayDate: string;

  @Column({ name: 'series', type: 'char', length: 4 })
  passportSeries: string;

  @Column({ name: 'number', type: 'char', length: 6 })
  passportNumber: string;

  @Column({ name: 'issue_date', type: 'varchar' })
  issueDate: string;

  @Column({ name: 'issued_by', type: 'varchar' })
  issuedBy: string;

  @Column({ name: 'registration_address', type: 'text' })
  registrationAddress: string;

  @OneToOne(() => ClientInfoEntity, (client) => client.flInfo, {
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
