import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length } from 'class-validator';
import { examples } from '~src/common/fake-data/data/data';

export class ClientPartBase {
  @ApiProperty({
    description: 'Номер телефона',
    type: String,
    example: examples.PHONE_EXAMPLE,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsString()
  @Length(11, 11)
  phone: string;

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
}
