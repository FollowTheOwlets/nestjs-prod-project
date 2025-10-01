import { ApiProperty } from '@nestjs/swagger';
import { DateUtils } from '~src/utils/date.utils';

export class OfferData {
  @ApiProperty({
    description: 'ID в базе данных',
    type: () => Number,
    example: 1,
    required: true,
    nullable: false
  })
  id: number;

  @ApiProperty({
    description: 'Уникальный код для конкретной точки',
    type: () => String,
    example: '35-46',
    required: true,
    nullable: false
  })
  code: string;

  @ApiProperty({
    description: 'Дата создания договора (оферты)',
    type: () => Date,
    example: DateUtils.today(),
    required: true,
    nullable: false
  })
  createdAt: Date;
}
