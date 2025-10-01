import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  IsOptional,
  IsString,
  Length,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { DateUtils } from '~src/utils/date.utils';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { examples } from '~src/common/fake-data/data/data';

export class CreateReportRqData {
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

  @ApiProperty({
    description: 'Статус платежа',
    type: () => Number,
    isArray: true,
    enum: PaymentStatus,
    example: [PaymentStatus.GIVE, PaymentStatus.DONE]
  })
  @IsNotEmpty({ message: 'Поле "statuses" не должно быть пустым' })
  @IsArray()
  @IsEnum(PaymentStatus, { each: true })
  @ArrayMinSize(1)
  statuses: PaymentStatus[];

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

  @ApiProperty({
    description: 'Программа лояльности',
    type: () => String,
    example: examples.LOYALTY_PROGRAM,
    required: true,
    nullable: false
  })
  @IsNotEmpty()
  @IsString()
  loyaltyProgram: string;

  @ApiProperty({
    description: 'Номер телефона',
    type: String,
    example: examples.PHONE_EXAMPLE,
    required: false,
    nullable: false
  })
  @IsOptional()
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsString()
  @Length(11, 11)
  phone?: string;
}

export class CreateReportRqDto {
  @ApiProperty({
    type: () => CreateReportRqData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => CreateReportRqData)
  data: CreateReportRqData;
}
