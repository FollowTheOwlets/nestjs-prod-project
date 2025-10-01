import { AccountType } from '~src/data/modules/account/enum/account-type';
import { ApiProperty } from '@nestjs/swagger';
import { CreateAccountClientInfo } from '~src/http/modules/account-payments/types/rs/create-account-client-info';
import { AccountEntity } from '~src/data/modules/account/entities/account.entity';
import { CreateAccountPaymentInfo } from '~src/http/modules/account-payments/types/rs/create-account-payment-info';

export class CreateAccountRsData {
  @ApiProperty({
    description: 'Размер оплаты',
    type: () => Number,
    example: 3000,
    required: true,
    nullable: false
  })
  cost: number;

  @ApiProperty({
    description: 'Наименование',
    type: () => String,
    example: 'Счет на оплату анализов',
    required: true,
    nullable: false
  })
  name: string;

  @ApiProperty({
    description: 'Тип счета 0 - одинарный / 1 - регулярный',
    type: () => Number,
    enum: AccountType,
    example: AccountType.REGULAR,
    required: true,
    nullable: false
  })
  type: AccountType;

  @ApiProperty({
    description: 'Информация о клиенте, которому выставлены счета',
    type: () => CreateAccountClientInfo,
    required: true,
    nullable: false
  })
  client: CreateAccountClientInfo;

  @ApiProperty({
    description: 'Планируемые оплаты по счету',
    type: () => CreateAccountPaymentInfo,
    isArray: true,
    required: true,
    nullable: false
  })
  payments: CreateAccountPaymentInfo[];
}

export class CreateAccountRsDto {
  @ApiProperty({
    description: 'Данные созданного платежа',
    type: () => CreateAccountRsData
  })
  data: CreateAccountRsData;

  static fromAccountEntity(account: AccountEntity): CreateAccountRsDto {
    return {
      data: {
        cost: account.cost,
        name: account.name,
        type: account.type,
        client: {
          phone: account.client.phone,
          uuid: account.client.uuid
        },
        payments: account.payments.map((payment) => ({
          plannedDate: payment.plannedDate,
          cost: payment.cost,
          paymentNumber: payment.paymentNumber,
          createdAt: payment.createdAt
        }))
      }
    };
  }
}
