import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNotEmptyObject,
  IsNumber,
  IsObject,
  IsString,
  ValidateIf,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { examples } from '~src/common/fake-data/data/data';

export class RegisterPointRqCommissions {
  @ApiProperty({
    description: 'Название комиссии',
    required: true,
    nullable: false,
    example: 'Комиссия организатора за сервис',
    type: () => String
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Размер комиссии',
    required: true,
    nullable: false,
    example: 3.5,
    type: () => String
  })
  @IsNumber()
  value: number;
}

export class RegisterPointRqData {
  @ApiProperty({
    description: 'Точка',
    required: true,
    nullable: false,
    example: examples.RETAIL_POINT,
    type: () => String
  })
  @IsNotEmpty()
  @IsString()
  retailPoint: string;

  @ApiProperty({
    description: 'Программа лояльности',
    required: true,
    nullable: false,
    example: examples.LOYALTY_PROGRAM,
    type: () => String
  })
  @IsNotEmpty()
  @IsString()
  loyaltyProgram: string;

  @ApiProperty({
    description: 'HOST куда отправлять сообщения',
    required: true,
    nullable: false,
    example: 'https://anvbot.stage.bms.group',
    type: () => String
  })
  @IsNotEmpty()
  @IsString()
  host: string;

  @ApiProperty({
    description: 'URL для возврата после оплаты',
    required: true,
    nullable: false,
    example: 'https://t.me/bms_cash_amb_dev_bot',
    type: () => String
  })
  @IsNotEmpty()
  @IsString()
  returnUrl: string;

  @ApiProperty({
    description: 'Файл из S3 (Шаблон для вставки)',
    required: false,
    nullable: false,
    example: 'offer-template.docx',
    type: () => String
  })
  @ValidateIf((_, v) => v !== undefined)
  @IsNotEmpty()
  @IsString()
  offerTemplate?: string;

  @ApiProperty({
    description: 'Файл из S3 (Шаблон для вставки)',
    required: false,
    nullable: false,
    example: 'act-template.docx',
    type: () => String
  })
  @ValidateIf((_, v) => v !== undefined)
  @IsNotEmpty()
  @IsString()
  actTemplate?: string;

  @ApiProperty({
    description: 'Файл из S3 (Шаблон для вставки)',
    required: false,
    nullable: false,
    example: 'report-template.docx',
    type: () => String
  })
  @ValidateIf((_, v) => v !== undefined)
  @IsNotEmpty()
  @IsString()
  reportTemplate?: string;

  @ApiProperty({
    description: 'Имеет ли собственную систему номеров договоров (оферт)',
    required: true,
    nullable: false,
    example: false,
    type: () => Boolean
  })
  @IsNotEmpty()
  @IsBoolean()
  hasCustomOfferIndex: boolean;

  @ApiProperty({
    description: 'Комиссии',
    required: true,
    nullable: false,
    isArray: true,
    example: [],
    type: () => RegisterPointRqCommissions
  })
  @IsArray()
  @IsNotEmptyObject()
  @ValidateNested({ each: true })
  @Type(() => RegisterPointRqCommissions)
  commissions: RegisterPointRqCommissions[];
}

export class RegisterPointRqDto {
  @ApiProperty({
    type: () => RegisterPointRqData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => RegisterPointRqData)
  data: RegisterPointRqData;
}
