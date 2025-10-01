import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsNotEmptyObject,
  IsNumber,
  IsObject,
  IsString,
  Min,
  ValidateNested
} from 'class-validator';
import { DateUtils } from '~src/utils/date.utils';
import { Type } from 'class-transformer';
import { ClientPartBase } from '~src/http/types/client-part-base';

export class CreateSingleAccountRqData extends ClientPartBase {
  @ApiProperty({
    description: 'Размер оплаты',
    type: () => Number,
    example: 3000,
    required: true,
    nullable: false
  })
  @IsNumber()
  @Min(0)
  cost: number;

  @ApiProperty({
    description: 'Планируемая дата оплаты',
    type: () => Date,
    example: DateUtils.today(),
    required: true,
    nullable: false
  })
  @IsDate()
  @Type(() => Date)
  plannedDate: Date;

  @ApiProperty({
    description: 'Наименование',
    type: () => String,
    example: 'Счет на оплату анализов',
    required: true,
    nullable: false
  })
  @IsString()
  name: string;
}

export class CreateSingleAccountRqDto {
  @ApiProperty({
    description: 'Данные для создания единоразового платежа',
    type: () => CreateSingleAccountRqData
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => CreateSingleAccountRqData)
  data: CreateSingleAccountRqData;
}
