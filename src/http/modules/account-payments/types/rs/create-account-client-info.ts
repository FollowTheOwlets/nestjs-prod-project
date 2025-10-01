import { ApiProperty } from '@nestjs/swagger';
import { v4 as uuidV4 } from 'uuid';

export class CreateAccountClientInfo {
  @ApiProperty({
    description: 'Номер телефона',
    type: () => String,
    example: '79992003456',
    required: true,
    nullable: false
  })
  phone: string;

  @ApiProperty({
    description: 'UUID пользователя',
    type: () => String,
    format: 'uuid',
    example: uuidV4(),
    required: true,
    nullable: false
  })
  uuid: string;
}
