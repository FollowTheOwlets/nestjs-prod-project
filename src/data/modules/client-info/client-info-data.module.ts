import { Module } from '@nestjs/common';
import { ClientInfoDataService } from './client-info-data.service';
import clientInfoRepositoryProvider from '~src/data/modules/client-info/provider/client-info-repository.provider';
import { PostgresqlModule } from '~src/data/storages/postgresql/postgresql.module';
import clientFlInfoRepositoryProvider from '~src/data/modules/client-info/provider/client-fl-info-repository.provider';
import clientIpInfoRepositoryProvider from '~src/data/modules/client-info/provider/client-ip-info-repository.provider';
import clientUlInfoRepositoryProvider from '~src/data/modules/client-info/provider/client-ul-info-repository.provider';

@Module({
  imports: [PostgresqlModule],
  providers: [
    ClientInfoDataService,
    clientInfoRepositoryProvider,
    clientFlInfoRepositoryProvider,
    clientIpInfoRepositoryProvider,
    clientUlInfoRepositoryProvider
  ],
  exports: [ClientInfoDataService]
})
export class ClientInfoDataModule {}
