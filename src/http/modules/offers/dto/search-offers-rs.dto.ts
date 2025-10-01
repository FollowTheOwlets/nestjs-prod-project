import { ApiProperty } from '@nestjs/swagger';
import { OfferData } from '~src/http/modules/offers/types/offer-data';
import { Pagination } from '~src/http/types/pagination';

export class SearchOffersRsDto {
  @ApiProperty({
    type: () => OfferData,
    isArray: true,
    required: true,
    nullable: false
  })
  data: OfferData[];

  @ApiProperty({
    description: 'Объект пагинации',
    type: () => Pagination,
    required: true,
    nullable: false
  })
  _pagination: Pagination;
}
