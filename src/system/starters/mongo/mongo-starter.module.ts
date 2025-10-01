import { Module } from '@nestjs/common';
import { MongoStarterService } from './mongo-starter.service';
import { RetailConfigDataModule } from '~src/data/modules/retail-config/retail-config-data.module';

@Module({
  imports: [RetailConfigDataModule],
  providers: [MongoStarterService]
})
export class MongoStarterModule {}
