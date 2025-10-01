import { ApiProperty } from '@nestjs/swagger';
import { Pagination } from '~src/http/types/pagination';
import { v4 as uuidV4 } from 'uuid';
import { DateUtils } from '~src/utils/date.utils';
import { ClientOfferData } from '~src/http/modules/clients/types/rs/client-offer-data';
import { examples } from '~src/common/fake-data/data/data';
import { ClientInfoType } from '~src/data/modules/client-info/entities/client-info.entity';

export class SearchClientRsV2Data {
  @ApiProperty({
    description: 'Номер телефона',
    type: String,
    example: '79992003456',
    required: true,
    nullable: false
  })
  phone: string;

  @ApiProperty({
    description: 'Номер телефона',
    type: String,
    example: ClientInfoType.FL,
    enum: ClientInfoType,
    required: true,
    nullable: false
  })
  clientType: string;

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

  @ApiProperty({
    description: 'Имя',
    type: String,
    example: examples.FIRST_NAME_EXAMPLE,
    required: false,
    nullable: false
  })
  firstName?: string;

  @ApiProperty({
    description: 'Отчество',
    type: String,
    example: examples.MIDDLE_NAME_EXAMPLE,
    required: false,
    nullable: false
  })
  middleName?: string;

  @ApiProperty({
    description: 'Фамилия',
    type: String,
    example: examples.LAST_NAME_EXAMPLE,
    required: false,
    nullable: false
  })
  lastName?: string;

  @ApiProperty({
    description: 'ИНН',
    examples: [examples.IP_INN, examples.UL_INN],
    required: false,
    nullable: false
  })
  inn?: string;

  @ApiProperty({
    description: 'Полное наименование',
    examples: [examples.UL_FULLNAME, examples.IP_FULLNAME],
    required: false,
    nullable: false
  })
  organizationName?: string;
}

export class SearchClientV2RsDto {
  @ApiProperty({
    description: 'Клиенты подходящие под критерии',
    type: () => SearchClientRsV2Data,
    isArray: true
  })
  data: SearchClientRsV2Data[];

  @ApiProperty({
    description: 'Объект пагинации',
    type: () => Pagination,
    required: true,
    nullable: false
  })
  _pagination: Pagination;
}
