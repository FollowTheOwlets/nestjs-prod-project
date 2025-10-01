import { IsString, Matches, IsNotEmpty, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClientPassportData {
  @ApiProperty({
    description: 'Серия российского паспорта (4 цифры)',
    example: '4510',
    type: String,
    format: 'string',
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsString()
  @Matches(/^\d{4}$/, {
    message: 'Серия паспорта должна состоять из 4 цифр'
  })
  series: string;

  @ApiProperty({
    description: 'Номер российского паспорта (6 цифр)',
    example: '123456',
    type: String,
    format: 'string',
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsString()
  @Matches(/^\d{6}$/, {
    message: 'Номер паспорта должен состоять из 6 цифр'
  })
  number: string;

  @ApiProperty({
    description: 'Дата выдачи паспорта в формате ISO 8601 (YYYY-MM-DD)',
    example: '2015-08-21',
    type: String,
    format: 'date',
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsDateString({}, { message: 'Дата выдачи должна быть валидной датой' })
  issueDate: string;

  @ApiProperty({
    description: 'Орган, выдавший паспорт',
    example: 'ОУФМС России по г. Москве',
    type: String,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsString()
  @IsNotEmpty({ message: 'Поле "issued_by" не может быть пустым' })
  issuedBy: string;

  @ApiProperty({
    description: 'Адрес регистрации',
    example: 'г. Москва, ул. Тверская, д. 1, кв. 1',
    type: String,
    required: true,
    nullable: false
  })
  @IsNotEmpty({ message: 'Поле не должно быть пустым' })
  @IsString()
  registrationAddress: string;
}
