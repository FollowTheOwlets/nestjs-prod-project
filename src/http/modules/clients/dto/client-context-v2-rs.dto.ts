import { ApiProperty } from '@nestjs/swagger';
import { AccountType } from '~src/data/modules/account/enum/account-type';
import { examples } from '~src/common/fake-data/data/data';
import { ClientInfoType } from '~src/data/modules/client-info/entities/client-info.entity';

export class ClientContextV2RsPayment {
  @ApiProperty({
    description: '',
    type: () => Number,
    required: true,
    nullable: false
  })
  id: number;

  @ApiProperty({
    description: 'Размер оплаты',
    type: () => Number,
    required: true,
    nullable: false
  })
  cost: number;

  @ApiProperty({
    description: '',
    type: () => Date,
    required: true,
    nullable: false
  })
  plannedDate: Date;
}

export class ClientContextV2RsProfileFL {
  @ApiProperty({
    description: 'Серия российского паспорта (4 цифры)',
    example: '4510',
    type: String,
    format: 'string',
    required: true,
    nullable: false
  })
  passportSeries: string;

  @ApiProperty({
    description: 'Номер российского паспорта (6 цифр)',
    example: '123456',
    type: String,
    format: 'string',
    required: true,
    nullable: false
  })
  passportNumber: string;

  @ApiProperty({
    description: 'Дата выдачи паспорта в формате ISO 8601 (YYYY-MM-DD)',
    example: '2015-08-21',
    type: String,
    format: 'date',
    required: true,
    nullable: false
  })
  issueDate: string;

  @ApiProperty({
    description: 'Орган, выдавший паспорт',
    example: 'ОУФМС России по г. Москве',
    type: String,
    required: true,
    nullable: false
  })
  issuedBy: string;

  @ApiProperty({
    description: 'Адрес регистрации',
    example: 'г. Москва, ул. Тверская, д. 1, кв. 1',
    type: String,
    required: true,
    nullable: false
  })
  registrationAddress: string;

  @ApiProperty({
    description: 'Имя',
    type: String,
    example: examples.FIRST_NAME_EXAMPLE,
    required: true,
    nullable: false
  })
  firstName: string;

  @ApiProperty({
    description: 'Отчество',
    type: String,
    example: examples.MIDDLE_NAME_EXAMPLE,
    required: true,
    nullable: false
  })
  middleName: string;

  @ApiProperty({
    description: 'Фамилия',
    type: String,
    example: examples.LAST_NAME_EXAMPLE,
    required: true,
    nullable: false
  })
  lastName: string;

  @ApiProperty({
    description: 'Дата рождения в формате ISO 8601 (YYYY-MM-DD)',
    example: '2015-08-21',
    type: String,
    format: 'date',
    required: true,
    nullable: false
  })
  birthdayDate: string;
}

export class ClientContextV2RsProfileUL {
  @ApiProperty({
    description: 'Форма ЮЛ (ООО, ПАО и т.п.)',
    example: 'ООО',
    required: true,
    nullable: false
  })
  entityForm: string;

  @ApiProperty({
    description: 'Полное наименование',
    example: examples.UL_FULLNAME,
    required: true,
    nullable: false
  })
  fullName: string;

  @ApiProperty({
    description: 'ИНН (10 цифр)',
    example: examples.UL_INN,
    required: true,
    nullable: false
  })
  inn: string;

  @ApiProperty({
    description: 'КПП (9 цифр)',
    example: examples.UL_KPP,
    required: true,
    nullable: false
  })
  kpp: string;

  @ApiProperty({
    description: 'ОГРН (13 цифр)',
    example: examples.UL_OGRN,
    required: true,
    nullable: false
  })
  ogrn: string;

  @ApiProperty({
    description: 'Юридический адрес',
    example: examples.UL_LEGAL_ADRESS,
    required: true,
    nullable: false,
    maxLength: 512
  })
  legalAddress: string;

  @ApiProperty({
    description: 'Должность подписанта',
    example: examples.UL_SIGNER_POSITION,
    required: true,
    nullable: false
  })
  signerPosition: string;

  @ApiProperty({
    description: 'ФИО подписанта',
    example: examples.UL_SIGNER_FIO,
    required: true,
    nullable: false
  })
  signerFio: string;

  @ApiProperty({
    description: 'На основании чего действует (Устав, доверенность и т.д.)',
    example: examples.UL_ACTING_ON,
    required: true,
    nullable: false
  })
  actingOn: string;

  @ApiProperty({
    description: 'Расчётный счёт (20 цифр)',
    example: examples.UL_SETTLEMENT_ACCOUNT,
    required: true,
    nullable: false
  })
  settlementAccount: string;

  @ApiProperty({
    description: examples.UL_BANK_BIK,
    example: '044525225',
    required: true,
    nullable: false
  })
  bankBik: string;

  @ApiProperty({
    description: 'Название банка',
    example: examples.UL_BANK_NAME,
    required: true,
    nullable: false
  })
  bankName: string;

  @ApiProperty({
    description: 'Корреспондентский счёт (20 цифр)',
    example: examples.UL_CORRESPONDENT_ACCOUNT,
    required: true,
    nullable: false
  })
  correspondentAccount: string;
}

export class ClientContextV2RsProfileIP {
  @ApiProperty({
    description: 'ИП',
    example: 'ИП',
    required: true,
    nullable: false
  })
  entityForm: string;

  @ApiProperty({
    description: 'Полное наименование',
    example: examples.IP_FULLNAME,
    required: true,
    nullable: false
  })
  fullName: string;

  @ApiProperty({
    description: 'ИНН (12 цифр)',
    example: examples.IP_INN,
    required: true,
    nullable: false
  })
  inn: string;

  @ApiProperty({
    description: 'ОГРНИП (15 цифр)',
    example: examples.IP_OGRNIP,
    required: true,
    nullable: false
  })
  ogrnip: string;

  @ApiProperty({
    description: 'Адрес регистрации',
    example: examples.UL_LEGAL_ADRESS,
    required: true,
    nullable: false
  })
  registrationAddress: string;

  @ApiProperty({
    description: 'Расчётный счёт (20 цифр)',
    example: examples.UL_SETTLEMENT_ACCOUNT,
    required: true,
    nullable: false
  })
  settlementAccount: string;

  @ApiProperty({
    description: 'БИК банка (9 цифр)',
    example: examples.UL_BANK_BIK,
    required: true,
    nullable: false
  })
  bankBik: string;

  @ApiProperty({
    description: 'Название банка',
    example: examples.UL_BANK_NAME,
    required: true,
    nullable: false
  })
  bankName: string;

  @ApiProperty({
    description: 'Корреспондентский счёт (20 цифр)',
    example: examples.UL_CORRESPONDENT_ACCOUNT,
    required: true,
    nullable: false
  })
  correspondentAccount: string;
}

export class ClientContextV2RsProfile {
  @ApiProperty({
    description: 'Точка пользователя',
    type: () => String,
    example: examples.RETAIL_POINT,
    required: true,
    nullable: false
  })
  retailPoint: string;

  @ApiProperty({
    description: 'Программа лояльности пользователя',
    type: () => String,
    example: examples.LOYALTY_PROGRAM,
    required: true,
    nullable: false
  })
  loyaltyProgram: string;

  @ApiProperty({
    description: 'Тип учетной записи пользователя зарегистрированный  в этой точке',
    type: () => String,
    example: ClientInfoType.FL,
    required: true,
    nullable: false
  })
  clientType: ClientInfoType;

  @ApiProperty({
    description: 'Данные учетной записи ФЛ',
    type: () => ClientContextV2RsProfileFL,
    required: true,
    nullable: true
  })
  fl: ClientContextV2RsProfileFL | null;

  @ApiProperty({
    description: 'Данные учетной записи ЮЛ',
    type: () => ClientContextV2RsProfileUL,
    required: true,
    nullable: true
  })
  ul: ClientContextV2RsProfileUL | null;

  @ApiProperty({
    description: 'Данные учетной записи ИП',
    type: () => ClientContextV2RsProfileIP,
    required: true,
    nullable: true
  })
  ip: ClientContextV2RsProfileIP | null;
}

export class ClientContextV2RsAccount {
  @ApiProperty({
    description: 'ID',
    type: () => Number,
    required: true,
    nullable: false
  })
  id: number;

  @ApiProperty({
    description: 'Точка пользователя',
    type: () => String,
    example: examples.RETAIL_POINT,
    required: true,
    nullable: false
  })
  retailPoint: string;

  @ApiProperty({
    description: 'Программа лояльности пользователя',
    type: () => String,
    example: examples.LOYALTY_PROGRAM,
    required: true,
    nullable: false
  })
  loyaltyProgram: string;

  @ApiProperty({
    description: 'Тип счета  0 - SINGLE, 1 - REGULAR',
    type: () => Number,
    example: 0,
    required: true,
    nullable: false
  })
  accountType: AccountType;

  @ApiProperty({
    description: 'Платежи',
    type: () => ClientContextV2RsPayment,
    isArray: true,
    required: true,
    nullable: false
  })
  payments: ClientContextV2RsPayment[];
}

export class ClientContextV2RsValue {
  @ApiProperty({
    description: 'Счета на клиенте в разных точках',
    type: () => ClientContextV2RsAccount,
    isArray: true,
    required: true,
    nullable: false
  })
  accounts: ClientContextV2RsAccount[];

  @ApiProperty({
    description: 'Профили клиента в разных точках',
    type: () => ClientContextV2RsProfile,
    required: true,
    nullable: false
  })
  profile: ClientContextV2RsProfile;
}

export class ClientContextV2RsData {
  @ApiProperty({
    description: 'Контекст клиента в определенной точке',
    type: () => ClientContextV2RsValue,
    required: true,
    nullable: false
  })
  '{{retailPoint}}:{{loyaltyProgram}}': ClientContextV2RsValue;
}

export class ClientContextV2RsDto {
  @ApiProperty({
    description: 'Контекст клиента в системе',
    type: () => ClientContextV2RsData
  })
  data: Record<string, ClientContextV2RsValue>;
}
