import { ApiProperty } from '@nestjs/swagger';
import { DateUtils } from '~src/utils/date.utils';

export class CreateAccountPaymentInfo {
  @ApiProperty({
    description: 'Планируемая дата оплаты',
    type: () => Date,
    example: DateUtils.today(),
    required: true,
    nullable: false
  })
  plannedDate: Date;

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
    description: 'Дата создания',
    type: () => Date,
    example: DateUtils.today(),
    required: true,
    nullable: false
  })
  createdAt: Date;
}
