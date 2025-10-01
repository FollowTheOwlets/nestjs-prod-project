import { ApiProperty } from '@nestjs/swagger';
import { ClientInfoData } from '~src/http/modules/clients/types/rs/client-info-data';

export class CreateClientRsDto {
  @ApiProperty({
    description: 'Сохраненная информация о пользователе',
    type: () => ClientInfoData
  })
  data: ClientInfoData;
}
