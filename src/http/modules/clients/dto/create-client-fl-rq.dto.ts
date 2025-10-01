import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  IsString,
  MinLength,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateClientPassportData } from '~src/http/modules/clients/types/rq/create-client-passport-data';
import { examples } from '~src/common/fake-data/data/data';
import { ClientPartBase } from '~src/http/types/client-part-base';

export class CreateClientRqData extends ClientPartBase {
  @ApiProperty({
    description: 'Имя',
    type: String,
    example: examples.FIRST_NAME_EXAMPLE,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsString()
  @MinLength(1)
  firstName: string;

  @ApiProperty({
    description: 'Отчество',
    type: String,
    example: examples.MIDDLE_NAME_EXAMPLE,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsString()
  @MinLength(1)
  middleName: string;

  @ApiProperty({
    description: 'Фамилия',
    type: String,
    example: examples.LAST_NAME_EXAMPLE,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsString()
  @MinLength(1)
  lastName: string;

  @ApiProperty({
    description: 'Дата рождения в формате ISO 8601 (YYYY-MM-DD)',
    example: '2015-08-21',
    type: String,
    format: 'date',
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsDateString({}, { message: 'Дата рождения должна быть валидной датой' })
  birthdayDate: string;

  @ApiProperty({
    type: () => CreateClientPassportData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => CreateClientPassportData)
  passportData: CreateClientPassportData;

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

export class CreateClientFlRqDto {
  @ApiProperty({
    type: () => CreateClientRqData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => CreateClientRqData)
  data: CreateClientRqData;
}
