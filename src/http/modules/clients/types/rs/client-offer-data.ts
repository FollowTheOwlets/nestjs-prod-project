import { ApiProperty } from '@nestjs/swagger';

export class ClientOfferData {
  @ApiProperty({
    description: 'Ссылка на сгенерированную оферту (Для точек, которые используют нашу генерацию)',
    type: String,
    required: false,
    nullable: false
  })
  offerLink?: string;

  @ApiProperty({
    description: 'КОД договора (оферты) для данной точки и клиента',
    type: () => String,
    required: true,
    nullable: false
  })
  code: string;

  @ApiProperty({
    description: 'Является ли внешним документом',
    type: () => Boolean,
    required: true,
    nullable: false
  })
  isExternalOffer: boolean;

  @ApiProperty({
    description: 'ID договора (оферты) в базе',
    type: () => String,
    required: true,
    nullable: false
  })
  id: number;
}
