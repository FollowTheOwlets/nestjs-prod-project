import { Module } from '@nestjs/common';
import { AccountDataService } from './account-data.service';
import { PostgresqlModule } from '~src/data/storages/postgresql/postgresql.module';
import accountRepositoryProvider from '~src/data/modules/account/provider/account-repository.provider';

@Module({
  imports: [PostgresqlModule],
  providers: [AccountDataService, accountRepositoryProvider],
  exports: [AccountDataService]
})
export class AccountDataModule {}
