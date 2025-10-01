import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsObject,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { ClientPartBase } from '~src/http/types/client-part-base';
import { examples } from '~src/common/fake-data/data/data';

export class CreateClientUlInfoData extends ClientPartBase {
  @ApiProperty({
    description: 'Форма ЮЛ (ООО, ПАО и т.п.)',
    example: 'ООО',
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Форма ЮЛ не должна быть пустой' })
  @IsString()
  @MinLength(1)
  entityForm: string;

  @ApiProperty({
    description: 'Полное наименование',
    example: examples.UL_FULLNAME,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Полное наименование не должно быть пустым' })
  @IsString()
  @MinLength(1)
  fullName: string;

  @ApiProperty({
    description: 'ИНН (10 цифр)',
    example: examples.UL_INN,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'ИНН не должен быть пустым' })
  @IsString()
  @Matches(/^\d{10}$/, { message: 'ИНН ЮЛ должен состоять из 10 цифр' })
  inn: string;

  @ApiProperty({
    description: 'КПП (9 цифр)',
    example: examples.UL_KPP,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'КПП не должен быть пустым' })
  @IsString()
  @Matches(/^\d{9}$/, { message: 'КПП должен состоять из 9 цифр' })
  kpp: string;

  @ApiProperty({
    description: 'ОГРН (13 цифр)',
    example: examples.UL_OGRN,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'ОГРН не должен быть пустым' })
  @IsString()
  @Matches(/^\d{13}$/, { message: 'ОГРН должен состоять из 13 цифр' })
  ogrn: string;

  @ApiProperty({
    description: 'Юридический адрес',
    example: examples.UL_LEGAL_ADRESS,
    required: true,
    nullable: false,
    maxLength: 512
  })
  @IsNotEmpty({ message: 'Юридический адрес не должен быть пустым' })
  @IsString()
  @MinLength(1)
  @MaxLength(512, { message: 'Юридический адрес не должен превышать 512 символов' })
  legalAddress: string;

  @ApiProperty({
    description: 'Должность подписанта',
    example: examples.UL_SIGNER_POSITION,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Должность подписанта не должна быть пустой' })
  @IsString()
  @MinLength(1)
  signerPosition: string;

  @ApiProperty({
    description: 'ФИО подписанта',
    example: examples.UL_SIGNER_FIO,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'ФИО подписанта не должно быть пустым' })
  @IsString()
  @MinLength(1)
  signerFio: string;

  @ApiProperty({
    description: 'На основании чего действует (Устав, доверенность и т.д.)',
    example: examples.UL_ACTING_ON,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Основание действий не должно быть пустым' })
  @IsString()
  @MinLength(1)
  actingOn: string;

  @ApiProperty({
    description: 'Расчётный счёт (20 цифр)',
    example: examples.UL_SETTLEMENT_ACCOUNT,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Р/с не должен быть пустым' })
  @IsString()
  @Matches(/^\d{20}$/, { message: 'Расчётный счёт должен состоять из 20 цифр' })
  settlementAccount: string;

  @ApiProperty({
    description: examples.UL_BANK_BIK,
    example: '044525225',
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'БИК не должен быть пустым' })
  @IsString()
  @Matches(/^\d{9}$/, { message: 'БИК должен состоять из 9 цифр' })
  bankBik: string;

  @ApiProperty({
    description: 'Название банка',
    example: examples.UL_BANK_NAME,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Название банка не должно быть пустым' })
  @IsString()
  @MinLength(1)
  bankName: string;

  @ApiProperty({
    description: 'Корреспондентский счёт (20 цифр)',
    example: examples.UL_CORRESPONDENT_ACCOUNT,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'К/с не должен быть пустым' })
  @IsString()
  @Matches(/^\d{20}$/, { message: 'Корреспондентский счёт должен состоять из 20 цифр' })
  correspondentAccount: string;

  @ApiProperty({
    description: 'Флаг, нужно ли генерировать договор (оферту)',
    type: () => Boolean,
    example: true,
    required: true,
    nullable: false
  })
  @IsNotEmpty()
  @IsBoolean()
  needGenerateOffer: boolean;
}

export class CreateClientUlRqDto {
  @ApiProperty({ type: () => CreateClientUlInfoData, required: true, nullable: false })
  @IsObject()
  @ValidateNested({ message: 'Не валидный объект data' })
  @Type(() => CreateClientUlInfoData)
  data: CreateClientUlInfoData;
}
