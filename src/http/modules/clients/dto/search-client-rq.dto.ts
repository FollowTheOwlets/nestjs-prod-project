import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  IsOptional,
  IsString,
  Length,
  MinLength,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { Pagination } from '~src/http/types/pagination';
import { examples } from '~src/common/fake-data/data/data';

export class SearchClientRqData {
  @ApiProperty({
    description: 'Номер телефона',
    type: () => String,
    example: examples.PHONE_EXAMPLE,
    required: false,
    nullable: false
  })
  @IsOptional()
  @IsString()
  @Length(11, 11)
  phone?: string;

  @ApiProperty({
    description: 'Имя',
    type: () => String,
    example: examples.FIRST_NAME_EXAMPLE,
    required: false,
    nullable: false
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  firstName?: string;

  @ApiProperty({
    description: 'Отчество',
    type: () => String,
    example: examples.MIDDLE_NAME_EXAMPLE,
    required: false,
    nullable: false
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  middleName?: string;

  @ApiProperty({
    description: 'Фамилия',
    type: () => String,
    example: examples.LAST_NAME_EXAMPLE,
    required: false,
    nullable: false
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  lastName?: string;

  @ApiProperty({
    description: 'Программа лояльности клиента',
    type: () => String,
    example: examples.LOYALTY_PROGRAM,
    required: true,
    nullable: false
  })
  @IsNotEmpty()
  @IsString()
  loyaltyProgram: string;

  @ApiProperty({
    description: 'Точка',
    type: () => String,
    example: examples.RETAIL_POINT,
    required: true,
    nullable: false
  })
  @IsNotEmpty()
  @IsString()
  retailPoint: string;
}

export class SearchClientRqDto {
  @ApiProperty({
    type: () => SearchClientRqData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => SearchClientRqData)
  data: SearchClientRqData;

  @ApiProperty({
    description: 'Фамилия',
    type: () => Pagination,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => Pagination)
  _pagination: Pagination;
}
