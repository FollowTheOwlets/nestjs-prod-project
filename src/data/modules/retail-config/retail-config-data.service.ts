import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  RetailConfig,
  RetailConfigDocument
} from '~src/data/modules/retail-config/schemas/retail-config';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RetailConfigDataService implements OnModuleInit {
  private readonly cache = new Map<string, RetailConfig>();

  constructor(
    @InjectModel(RetailConfig.name) private configModel: Model<RetailConfigDocument>,
    private readonly logger: Logger,
    private readonly configService: ConfigService
  ) {}

  async onModuleInit() {
    await this.localInit();
    await this.reload();
    this.logger.debug('Зарегистрированные точки:', this.cache);
  }

  /**
   * Reload all configs from DB into in-memory cache
   */
  async reload(): Promise<void> {
    const rawConfigs = await this.configModel.find().lean<RetailConfig[]>().exec();
    this.cache.clear();

    rawConfigs.forEach((cfg) => {
      const key = this.buildKey(cfg.retailPoint, cfg.loyaltyProgram);
      this.cache.set(key, cfg);
    });
  }

  private buildKey(retailPoint: string, loyaltyProgram: string): string {
    return `${retailPoint}::${loyaltyProgram}`;
  }

  /**
   * Get config by retail point and program
   */
  get(retailPoint: string, loyaltyProgram: string): RetailConfig {
    const key = this.buildKey(retailPoint, loyaltyProgram);
    const cfg = this.cache.get(key);
    if (!cfg) {
      throw new NotFoundException(
        `Точка не зарегистрирована retailPoint=${retailPoint}, loyaltyProgram=${loyaltyProgram}`
      );
    }
    return cfg;
  }

  /**
   * Get configMap
   */
  getAll(): Map<string, RetailConfig> {
    return this.cache;
  }

  /**
   * Create or update config if exists
   */
  async upsert(config: RetailConfig): Promise<void> {
    const { retailPoint, loyaltyProgram } = config;
    const filter = { retailPoint, loyaltyProgram };
    await this.configModel.updateOne(filter, { $set: config }, { upsert: true }).exec();
    const key = this.buildKey(retailPoint, loyaltyProgram);
    this.cache.set(key, config);
  }

  /**
   * Append config only if not exists
   */
  async append(config: RetailConfig): Promise<void> {
    const { retailPoint, loyaltyProgram } = config;
    const filter = { retail_point: retailPoint, loyalty_program: loyaltyProgram };
    const exists = await this.configModel.exists(filter);

    if (exists) {
      await this.upsert(config);
      return;
    }

    const created = new this.configModel(config);

    await created.save();
    const key = this.buildKey(retailPoint, loyaltyProgram);
    this.cache.set(key, config);
  }

  /**
   * Delete config by keys
   */
  async delete(retailPoint: string, loyaltyProgram: string): Promise<void> {
    await this.configModel
      .deleteOne({ retail_point: retailPoint, loyalty_program: loyaltyProgram })
      .exec();
    const key = this.buildKey(retailPoint, loyaltyProgram);
    this.cache.delete(key);
  }

  private async localInit() {
    if (!this.configService.get<boolean>('local.retail-config-init')) {
      return;
    }

    await this.append({
      loyaltyProgram: '*****',
      retailPoint: '*****',
      returnUrl: '*****',
      host: '*****',
      hasCustomOfferIndex: false,
      reportTemplate: 'report-template.pdf',
      actTemplateFL: 'act-template.docx',
      actTemplateUL: 'act-template.docx',
      actTemplateIP: 'act-template.docx',
      offerTemplateFL: 'offer-template.docx',
      offerTemplateUL: 'offer-template.docx',
      offerTemplateIP: 'offer-template.docx',
      offerIndex: 0,
      commissions: [
        {
          name: 'Комиссия организатора за сервис',
          value: 3.5
        }
      ]
    });

    await this.append({
      loyaltyProgram: '*****',
      retailPoint: '*****',
      returnUrl: '*****',
      host: '*****',
      reportTemplate: 'report-template.pdf',
      actTemplateFL: 'act-template.docx',
      actTemplateUL: 'act-template.docx',
      actTemplateIP: 'act-template.docx',
      offerTemplateFL: 'offer-template.docx',
      offerTemplateUL: 'offer-template.docx',
      offerTemplateIP: 'offer-template.docx',
      hasCustomOfferIndex: true,
      offerIndex: 0,
      commissions: []
    });
  }
}
