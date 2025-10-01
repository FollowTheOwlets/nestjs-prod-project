import { DataSource } from 'typeorm';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';

export const PAYMENT_REPO_INJECT_KEY = 'PAYMENT_REPOSITORY';

export default {
  provide: PAYMENT_REPO_INJECT_KEY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(PaymentEntity),
  inject: [DataSource]
};
