import { DataSource } from 'typeorm';
import { ClientIpInfoEntity } from '~src/data/modules/client-info/entities/client-ip-info.entity';

export const CLIENT_IP_INFO_REPO_INJECT_KEY = 'CLIENT_IP_INFO_REPOSITORY';

export default {
  provide: CLIENT_IP_INFO_REPO_INJECT_KEY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(ClientIpInfoEntity),
  inject: [DataSource]
};
