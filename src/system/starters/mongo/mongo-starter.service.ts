import { Injectable, OnModuleInit } from '@nestjs/common';
import { RetailConfigDataService } from '~src/data/modules/retail-config/retail-config-data.service';
import { RetailConfig } from '~src/data/modules/retail-config/schemas/retail-config';

@Injectable()
export class MongoStarterService implements OnModuleInit {
  constructor(private readonly retailConfig: RetailConfigDataService) {}

  async onModuleInit(): Promise<void> {
    const pairs = Array.from(this.retailConfig.getAll().entries());

    const promises = pairs.map(([_, config]: [string, RetailConfig]) => {
      if (Array.isArray(config.commissions)) return;
      if (config.retailPoint === '3784') {
        config.commissions = [
          {
            name: 'Комиссия организатора за сервис',
            value: 3.5
          }
        ];
      } else {
        config.commissions = [];
      }

      return this.retailConfig.upsert(config);
    });

    await Promise.all(promises);
  }
}
