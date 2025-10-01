import { DataSource } from 'typeorm';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';

export const CLIENT_INFO_REPO_INJECT_KEY = 'CLIENT_INFO_REPOSITORY';

export default {
  provide: CLIENT_INFO_REPO_INJECT_KEY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(ClientInfoEntity),
  inject: [DataSource]
};
