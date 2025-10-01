import { DataSource } from 'typeorm';
import { AccountEntity } from '~src/data/modules/account/entities/account.entity';

export const ACCOUNT_REPO_INJECT_KEY = 'ACCOUNT_REPOSITORY';

export default {
  provide: ACCOUNT_REPO_INJECT_KEY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(AccountEntity),
  inject: [DataSource]
};
