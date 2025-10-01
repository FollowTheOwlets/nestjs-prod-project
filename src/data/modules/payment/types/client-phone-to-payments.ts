import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';

export interface ClientPhoneToPayments {
  clientPhone: string;
  paymentsGroup: {
    [K in PaymentStatus]: PaymentEntity[];
  };
}
