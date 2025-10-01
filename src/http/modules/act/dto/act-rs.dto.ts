import { ActStatus } from '~src/data/modules/act/enum/act-status';
import { ApiProperty } from '@nestjs/swagger';
import { DateUtils } from '~src/utils/date.utils';

export class ActRsData {
  @ApiProperty({
    description: 'ID акта',
    type: () => Number,
    example: 1,
    required: true,
    nullable: false
  })
  id: number;

  @ApiProperty({
    description: 'Статус подписания ',
    type: () => Number,
    example: ActStatus.SIGN,
    enum: ActStatus,
    required: true,
    nullable: false
  })
  status: ActStatus;

  @ApiProperty({
    description: 'Ссылка на документ',
    type: () => String,
    required: false,
    nullable: false
  })
  link: string | null;

  @ApiProperty({
    description: 'Дата подписания',
    type: () => Date,
    example: DateUtils.today(),
    required: true,
    nullable: true
  })
  signAt: Date | null;

  @ApiProperty({
    description: 'Дата создания',
    type: () => Date,
    example: DateUtils.today(),
    required: true,
    nullable: true
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Id платежей которые взяты в акт выполненных работ',
    required: true,
    isArray: true,
    type: () => Number
  })
  paymentsIds: number[];
}

export class ActRsDto {
  @ApiProperty({
    type: () => ActRsData,
    required: true,
    nullable: false
  })
  data: ActRsData;
}

export class ActRsArrayDto {
  @ApiProperty({
    type: () => ActRsData,
    isArray: true,
    required: true,
    nullable: false
  })
  data: ActRsData[];
}
