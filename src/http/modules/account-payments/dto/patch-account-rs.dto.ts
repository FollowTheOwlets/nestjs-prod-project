import { ApiProperty } from '@nestjs/swagger';
import { CreateAccountPaymentInfo } from '~src/http/modules/account-payments/types/rs/create-account-payment-info';

export class PatchAccountRsDto {
  @ApiProperty({
    description: 'Массив обновленных платежей',
    type: () => CreateAccountPaymentInfo,
    isArray: true
  })
  data: CreateAccountPaymentInfo[];
}
