import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmptyObject, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { Pagination } from '~src/http/types/pagination';
import { ClientPartBase } from '~src/http/types/client-part-base';

export class SearchOffersRqData extends ClientPartBase {}

export class SearchOffersRqDto {
  @ApiProperty({
    type: () => SearchOffersRqData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => SearchOffersRqData)
  data: SearchOffersRqData;

  @ApiProperty({
    description: 'Фамилия',
    type: () => Pagination,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => Pagination)
  _pagination: Pagination;
}
