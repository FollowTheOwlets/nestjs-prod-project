import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmptyObject, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { DateUtils } from '~src/utils/date.utils';

export class PayCallbackRsData {
  @ApiProperty({
    description: 'Планируемая дата оплаты',
    type: () => Date,
    example: DateUtils.today(),
    required: true,
    nullable: false
  })
  plannedDate: Date;

  @ApiProperty({
    description: 'Статус оплаты',
    type: () => Number,
    example: PaymentStatus.DONE,
    enum: PaymentStatus,
    required: true,
    nullable: false
  })
  status: PaymentStatus;

  @ApiProperty({
    description: 'Размер оплаты',
    type: () => Number,
    example: 3000,
    required: true,
    nullable: false
  })
  cost: number;

  @ApiProperty({
    description: 'Порядковый номер оплаты',
    type: () => Number,
    example: 1,
    required: true,
    nullable: false
  })
  paymentNumber: number;

  @ApiProperty({
    description: 'Дата оплаты',
    type: () => Date,
    example: DateUtils.today(),
    required: true,
    nullable: true
  })
  paymentAt: Date | null;
}

export class PayCallbackRsDto {
  @ApiProperty({
    type: () => PayCallbackRsData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => PayCallbackRsData)
  data: PayCallbackRsData;
}
