import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsNotEmpty, IsNotEmptyObject, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { DateUtils } from '~src/utils/date.utils';
import { ClientPartBase } from '~src/http/types/client-part-base';

export class CreateActFromDatesData extends ClientPartBase {
  @ApiProperty({
    description: 'Начальная дата периода (включительно)',
    type: 'string',
    format: 'date-time',
    example: DateUtils.subtractMonths(DateUtils.today(), 1),
    required: true
  })
  @IsNotEmpty({ message: 'Поле "from" не должно быть пустым' })
  @IsDate({ message: '"from" должен быть корректной датой' })
  @Type(() => Date)
  from: Date;

  @ApiProperty({
    description: 'Конечная дата периода (включительно)',
    type: 'string',
    format: 'date-time',
    example: DateUtils.today(),
    required: true
  })
  @IsNotEmpty({ message: 'Поле "to" не должно быть пустым' })
  @IsDate({ message: '"to" должен быть корректной датой' })
  @Type(() => Date)
  to: Date;
}

export class CreateActFromDatesDto {
  @ApiProperty({
    type: () => CreateActFromDatesData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => CreateActFromDatesData)
  data: CreateActFromDatesData;
}
