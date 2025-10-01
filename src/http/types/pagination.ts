import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';

export class Pagination {
  @ApiProperty({
    description: 'кол-во записей',
    example: 10,
    required: true,
    nullable: false
  })
  @IsNumber()
  @Min(1)
  size: number;

  @ApiProperty({
    description: 'Номер страницы',
    example: 0,
    required: true,
    nullable: false
  })
  @IsNumber()
  @Min(0)
  page: number;
}
