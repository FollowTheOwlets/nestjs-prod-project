import { Module } from '@nestjs/common';
import { RetailConfigHttpController } from './retail-config-http.controller';
import { RetailConfigHttpService } from './retail-config-http.service';
import { RetailConfigDataModule } from '~src/data/modules/retail-config/retail-config-data.module';

@Module({
  imports: [RetailConfigDataModule],
  controllers: [RetailConfigHttpController],
  providers: [RetailConfigHttpService]
})
export class RetailConfigHttpModule {}
