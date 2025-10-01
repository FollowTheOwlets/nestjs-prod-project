import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigModule } from '~src/common/modules/config/config.module';
import { join } from 'path';

export default {
  import: [ConfigModule],
  inject: [ConfigService, Logger],
  provide: DataSource,
  useFactory: async (config: ConfigService) => {
    const dataSource = new DataSource({
      ...config.getOrThrow<DataSourceOptions>('database.psql'),
      entities: [join(__dirname, '../../../**/entities/*.entity{.ts,.js}')],
      migrations: [join(__dirname, '../../../../../dist/data/storages/postgresql/changes/**/*.js')]
    });
    return await dataSource.initialize();
  }
};
