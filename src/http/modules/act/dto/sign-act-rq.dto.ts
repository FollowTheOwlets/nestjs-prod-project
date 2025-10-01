import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmptyObject, IsObject, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SignActRqData {
  @ApiProperty({
    description: 'Id акта для подписания',
    type: () => Number,
    example: 12,
    required: true,
    nullable: false
  })
  @IsInt()
  @Min(1)
  id: number;

  @ApiProperty({
    description: 'Флаг подписания true / false',
    type: () => Number,
    example: true,
    required: true,
    nullable: false
  })
  @IsBoolean()
  sign: boolean;
}

export class SignActRqDto {
  @ApiProperty({
    type: () => SignActRqData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({
    message: 'Не валидный объект data'
  })
  @Type(() => SignActRqData)
  data: SignActRqData;
}
