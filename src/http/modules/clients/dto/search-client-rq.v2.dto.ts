import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNotEmptyObject, IsObject, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { Pagination } from '~src/http/types/pagination';
import { examples } from '~src/common/fake-data/data/data';

export class SearchClientV2RqData {
  @ApiProperty({
    description: 'Программа лояльности клиента',
    type: () => String,
    example: examples.LOYALTY_PROGRAM,
    required: true,
    nullable: false
  })
  @IsNotEmpty()
  @IsString()
  loyaltyProgram: string;

  @ApiProperty({
    description: 'Точка',
    type: () => String,
    example: examples.RETAIL_POINT,
    required: true,
    nullable: false
  })
  @IsNotEmpty()
  @IsString()
  retailPoint: string;
}

export class SearchClientV2RqDto {
  @ApiProperty({
    type: () => SearchClientV2RqData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => SearchClientV2RqData)
  data: SearchClientV2RqData;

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
