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

export class CreateRegularAccountRqData extends ClientPartBase {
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
    description: 'Планируемая дата первой оплаты',
    type: () => Date,
    example: DateUtils.today(),
    required: true,
    nullable: false
  })
  @IsDate()
  @Type(() => Date)
  plannedDate: Date;

  @ApiProperty({
    description: 'Количество месяцев оплаты (минимум 2)',
    type: () => Number,
    example: 2,
    required: true,
    nullable: false
  })
  @IsNumber()
  @Min(2)
  monthsCount: number;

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

export class CreateRegularAccountRqDto {
  @ApiProperty({
    description: 'Данные для создания регулярного платежа',
    type: () => CreateRegularAccountRqData
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => CreateRegularAccountRqData)
  data: CreateRegularAccountRqData;
}
