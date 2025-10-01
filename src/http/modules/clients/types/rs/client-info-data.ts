import { ApiProperty } from '@nestjs/swagger';
import { DateUtils } from '~src/utils/date.utils';
import { ClientOfferData } from '~src/http/modules/clients/types/rs/client-offer-data';
import { examples } from '~src/common/fake-data/data/data';
import { v4 as uuidV4 } from 'uuid';

export class ClientInfoData {
  @ApiProperty({
    description: 'Номер телефона',
    type: String,
    example: '79992003456',
    required: true,
    nullable: false
  })
  phone: string;

  @ApiProperty({
    description: 'UUID пользователя',
    type: () => String,
    format: 'uuid',
    example: uuidV4(),
    required: true,
    nullable: false
  })
  uuid: string;

  @ApiProperty({
    description: 'Дата создания',
    type: Date,
    example: DateUtils.today(),
    required: true,
    nullable: false
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Дата создания',
    type: () => ClientOfferData,
    required: false,
    nullable: false
  })
  offer?: ClientOfferData;

  @ApiProperty({
    description: 'Точка пользователя',
    type: () => String,
    example: examples.RETAIL_POINT,
    required: true,
    nullable: false
  })
  retailPoint: string;

  @ApiProperty({
    description: 'Программа лояльности пользователя',
    type: () => String,
    example: examples.LOYALTY_PROGRAM,
    required: true,
    nullable: false
  })
  loyaltyProgram: string;
}
