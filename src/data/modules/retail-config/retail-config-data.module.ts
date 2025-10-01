import { Module } from '@nestjs/common';
import { RetailConfigDataService } from './retail-config-data.service';
import { MongooseModule } from '@nestjs/mongoose';
import {
  RetailConfig,
  RetailConfigSchema
} from '~src/data/modules/retail-config/schemas/retail-config';

@Module({
  imports: [MongooseModule.forFeature([{ name: RetailConfig.name, schema: RetailConfigSchema }])],
  providers: [RetailConfigDataService],
  exports: [RetailConfigDataService]
})
export class RetailConfigDataModule {}
