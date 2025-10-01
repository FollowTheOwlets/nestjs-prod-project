import { Module } from '@nestjs/common';
import { ClientContextLogicService } from './client-context-logic.service';
import { AccountDataModule } from '~src/data/modules/account/account-data.module';
import { ClientInfoDataModule } from '~src/data/modules/client-info/client-info-data.module';

@Module({
  imports: [AccountDataModule, ClientInfoDataModule],
  providers: [ClientContextLogicService],
  exports: [ClientContextLogicService]
})
export class ClientContextLogicModule {}
