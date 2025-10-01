import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsObject,
  IsString,
  Matches,
  MinLength,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { ClientPartBase } from '~src/http/types/client-part-base';
import { examples } from '~src/common/fake-data/data/data';

export class CreateClientIpInfoData extends ClientPartBase {
  @ApiProperty({
    description: 'Полное наименование',
    example: examples.IP_FULLNAME,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Полное наименование не должно быть пустым' })
  @IsString()
  @MinLength(1)
  fullName: string;

  @ApiProperty({
    description: 'ИНН (12 цифр)',
    example: examples.IP_INN,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'ИНН не должен быть пустым' })
  @IsString()
  @Matches(/^\d{12}$/, { message: 'ИНН ИП должен состоять из 12 цифр' })
  inn: string;

  @ApiProperty({
    description: 'ОГРНИП (15 цифр)',
    example: examples.IP_OGRNIP,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'ОГРНИП не должен быть пустым' })
  @IsString()
  @Matches(/^\d{15}$/, { message: 'ОГРНИП должен состоять из 15 цифр' })
  ogrnip: string;

  @ApiProperty({
    description: 'Адрес регистрации',
    example: examples.UL_LEGAL_ADRESS,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Адрес регистрации не должен быть пустым' })
  @IsString()
  @MinLength(1)
  registrationAddress: string;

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
    description: 'БИК банка (9 цифр)',
    example: examples.UL_BANK_BIK,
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

export class CreateClientIpRqDto {
  @ApiProperty({ type: () => CreateClientIpInfoData, required: true, nullable: false })
  @IsObject()
  @ValidateNested({ message: 'Не валидный объект data' })
  @Type(() => CreateClientIpInfoData)
  data: CreateClientIpInfoData;
}
