import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmptyObject, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ClientPartBase } from '~src/http/types/client-part-base';

export class DeleteAccountRqData extends ClientPartBase {}

export class DeleteAccountRqDto {
  @ApiProperty({
    description: 'Данные для обновления платежа',
    type: () => DeleteAccountRqData
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => DeleteAccountRqData)
  data: DeleteAccountRqData;
}
