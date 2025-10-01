import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmptyObject,
  IsNumber,
  IsObject,
  Max,
  Min,
  ValidateIf,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { ClientPartBase } from '~src/http/types/client-part-base';

export class PatchAccountRqData extends ClientPartBase {
  @ApiProperty({
    description: 'Размер оплаты',
    type: () => Number,
    example: 3000,
    required: false,
    nullable: false
  })
  @ValidateIf((_, val) => val !== undefined)
  @IsNumber()
  @Min(0)
  cost?: number;

  @ApiProperty({
    description: 'Новый день месяца',
    type: () => Date,
    example: 31,
    required: false,
    nullable: false
  })
  @ValidateIf((_, val) => val !== undefined)
  @IsNumber()
  @Min(1)
  @Max(31)
  day?: number;
}

export class PatchAccountRqDto {
  @ApiProperty({
    description: 'Данные для обновления платежа',
    type: () => PatchAccountRqData
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => PatchAccountRqData)
  data: PatchAccountRqData;
}
