import { ApiProperty } from '@nestjs/swagger';
import { Pagination } from '~src/http/types/pagination';
import { ClientInfoData } from '~src/http/modules/clients/types/rs/client-info-data';

export class SearchClientRsDto {
  @ApiProperty({
    description: 'Клиенты подходящие под критерии',
    type: () => ClientInfoData,
    isArray: true
  })
  data: ClientInfoData[];

  @ApiProperty({
    description: 'Объект пагинации',
    type: () => Pagination,
    required: true,
    nullable: false
  })
  _pagination: Pagination;
}
