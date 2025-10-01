import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  IsString,
  Length,
  ValidateIf,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { Pagination } from '~src/http/types/pagination';
import { ActStatus } from '~src/data/modules/act/enum/act-status';
import { DateUtils } from '~src/utils/date.utils';
import { examples } from '~src/common/fake-data/data/data';

export class SearchActsRqData {
  @ApiProperty({
    description: 'Номер телефона',
    type: String,
    example: examples.PHONE_EXAMPLE,
    required: false,
    nullable: false
  })
  @ValidateIf((_, v) => v !== undefined)
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsString()
  @Length(11, 11)
  phone?: string;

  @ApiProperty({
    description: 'Точка пользователя',
    type: () => String,
    example: examples.RETAIL_POINT,
    required: true,
    nullable: false
  })
  @IsNotEmpty()
  @IsString()
  retailPoint: string;

  @ApiProperty({
    description: 'Программа лояльности',
    type: () => String,
    example: examples.LOYALTY_PROGRAM,
    required: true,
    nullable: false
  })
  @IsNotEmpty()
  @IsString()
  loyaltyProgram: string;

  @ApiProperty({
    description: 'Статус подписания ',
    type: () => Number,
    example: ActStatus.SIGN,
    enum: ActStatus,
    required: false,
    nullable: false
  })
  @ValidateIf((_, v) => v !== undefined)
  @IsEnum(ActStatus)
  status?: ActStatus;

  @ApiProperty({
    description: 'Дата создания ДО',
    type: () => Date,
    example: DateUtils.today(),
    required: false,
    nullable: false
  })
  @ValidateIf((_, v) => v !== undefined)
  @IsDate()
  @Type(() => Date)
  createdAtBefore?: Date;

  @ApiProperty({
    description: 'Дата создания ПОСЛЕ',
    type: () => Date,
    example: DateUtils.today(),
    required: false,
    nullable: false
  })
  @ValidateIf((_, v) => v !== undefined)
  @IsDate()
  @Type(() => Date)
  createdAtAfter?: Date;
}

export class SearchActsRqDto {
  @ApiProperty({
    type: () => SearchActsRqData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => SearchActsRqData)
  data: SearchActsRqData;

  @ApiProperty({
    description: 'Пагинация',
    type: () => Pagination,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект _pagination'
  })
  @Type(() => Pagination)
  _pagination: Pagination;
}
