import { DataSource } from 'typeorm';
import { ActEntity } from '~src/data/modules/act/entities/act.entity';

export const ACT_REPO_INJECT_KEY = 'ACT_REPOSITORY';
export default {
  provide: ACT_REPO_INJECT_KEY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(ActEntity),
  inject: [DataSource]
};
