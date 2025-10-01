import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  IsString,
  Length,
  NotEquals,
  ValidateNested
} from 'class-validator';
import { DateUtils } from '~src/utils/date.utils';
import { Type } from 'class-transformer';
import { ClientPartBase } from '~src/http/types/client-part-base';

export class CreateOfferRqData extends ClientPartBase {
  @ApiProperty({
    description: 'Номер договора (оферты) или уникальный номер документа',
    type: () => String,
    example: '34-56',
    required: true,
    nullable: false
  })
  @IsNotEmpty()
  @IsString()
  @NotEquals('')
  @Length(1, 256)
  uniqueOfferCode: string;

  @ApiProperty({
    description: 'Дата подписания договора (оферты)',
    type: () => Date,
    example: DateUtils.today(),
    required: true,
    nullable: false
  })
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  offerCreateDate: Date;
}

export class CreateOfferRqDto {
  @ApiProperty({
    type: () => CreateOfferRqData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => CreateOfferRqData)
  data: CreateOfferRqData;
}
