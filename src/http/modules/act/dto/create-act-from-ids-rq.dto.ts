import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmptyObject,
  IsObject,
  Min,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateActFromIdsRqData {
  @ApiProperty({
    description: 'Id платежей которые взяты в акт выполненных работ',
    required: true,
    isArray: true,
    type: () => Number
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'Должен быть передан массив хотя бы из одного ID' })
  @Type(() => Number)
  @IsInt({ each: true, message: 'Каждый элемент paymentIds должен быть целым числом' })
  @Min(1, { each: true, message: 'Каждый ID в paymentIds должен быть не меньше 1' })
  paymentIds: number[];
}

export class CreateActFromIdsRqDto {
  @ApiProperty({
    type: () => CreateActFromIdsRqData,
    required: true,
    nullable: false
  })
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => CreateActFromIdsRqData)
  data: CreateActFromIdsRqData;
}
