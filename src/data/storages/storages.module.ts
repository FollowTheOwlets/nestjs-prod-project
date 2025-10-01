import { Module } from '@nestjs/common';
import { MongodbModule } from '~src/data/storages/mongodb/mongodb.module';
import { PostgresqlModule } from '~src/data/storages/postgresql/postgresql.module';

@Module({
  imports: [MongodbModule, PostgresqlModule]
})
export class StoragesModule {}
