import { DataSource } from 'typeorm';
import { ClientFlInfoEntity } from '~src/data/modules/client-info/entities/client-fl-info.entity';

export const CLIENT_FL_INFO_REPO_INJECT_KEY = 'CLIENT_FL_INFO_REPOSITORY';

export default {
  provide: CLIENT_FL_INFO_REPO_INJECT_KEY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(ClientFlInfoEntity),
  inject: [DataSource]
};
