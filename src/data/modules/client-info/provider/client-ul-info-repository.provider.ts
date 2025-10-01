import { DataSource } from 'typeorm';
import { ClientUlInfoEntity } from '~src/data/modules/client-info/entities/client-ul-info.entity';

export const CLIENT_UL_INFO_REPO_INJECT_KEY = 'CLIENT_UL_INFO_REPOSITORY';

export default {
  provide: CLIENT_UL_INFO_REPO_INJECT_KEY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(ClientUlInfoEntity),
  inject: [DataSource]
};
