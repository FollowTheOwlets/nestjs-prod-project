import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Service } from '~src/data/storages/s3/s3.service';
import { join } from 'path';
import { readFileSync } from 'fs';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { RetailConfigDataService } from '~src/data/modules/retail-config/retail-config-data.service';
import { RetailConfig } from '~src/data/modules/retail-config/schemas/retail-config';
import { ClientInfoType } from '~src/data/modules/client-info/entities/client-info.entity';

interface DefaultTemplates {
  act: string;
  offer: string;
  report: string;
}

@Injectable()
export class DocTemplateDataService implements OnModuleInit {
  private cache: Map<string, Buffer>;
  private defaultTemplates: DefaultTemplates;

  constructor(
    private readonly config: ConfigService,
    private readonly retailConfig: RetailConfigDataService,
    private readonly s3: S3Service
  ) {
    this.cache = new Map();
    this.defaultTemplates = this.config.getOrThrow<DefaultTemplates>('service.default-templates');
  }

  getOfferTemplateByRetailPointAndLoyaltyProgram(
    retailPoint: string,
    loyaltyProgram: string,
    type: ClientInfoType = ClientInfoType.FL
  ) {
    switch (type) {
      case ClientInfoType.FL:
        return this.getFromCacheOrThrow(
          this.retailConfig.get(retailPoint, loyaltyProgram).offerTemplateFL ||
            this.defaultTemplates.offer
        );
      case ClientInfoType.IP:
        return this.getFromCacheOrThrow(
          this.retailConfig.get(retailPoint, loyaltyProgram).offerTemplateIP ||
            this.defaultTemplates.offer
        );
      case ClientInfoType.UL:
        return this.getFromCacheOrThrow(
          this.retailConfig.get(retailPoint, loyaltyProgram).offerTemplateUL ||
            this.defaultTemplates.offer
        );
    }
  }

  getActTemplateByRetailPointAndLoyaltyProgram(
    retailPoint: string,
    loyaltyProgram: string,
    type: ClientInfoType = ClientInfoType.FL
  ) {
    switch (type) {
      case ClientInfoType.FL:
        return this.getFromCacheOrThrow(
          this.retailConfig.get(retailPoint, loyaltyProgram).actTemplateFL ||
            this.defaultTemplates.act
        );
      case ClientInfoType.IP:
        return this.getFromCacheOrThrow(
          this.retailConfig.get(retailPoint, loyaltyProgram).actTemplateIP ||
            this.defaultTemplates.act
        );
      case ClientInfoType.UL:
        return this.getFromCacheOrThrow(
          this.retailConfig.get(retailPoint, loyaltyProgram).actTemplateUL ||
            this.defaultTemplates.act
        );
    }
  }

  getReportTemplateByRetailPointAndLoyaltyProgram(retailPoint: string, loyaltyProgram: string) {
    return this.getFromCacheOrThrow(
      this.retailConfig.get(retailPoint, loyaltyProgram).reportTemplate ||
        this.defaultTemplates.report
    );
  }

  private getFromCacheOrThrow(key: string): Buffer {
    const result = this.cache.get(key);

    if (!result) {
      throw new NotFoundException(`Не загружен шаблон документа ${key}`);
    }

    return result;
  }

  @Trace('S3Service.onModuleInit', { root: true })
  async onModuleInit(): Promise<void> {
    const names = Array.from(this.retailConfig.getAll().entries()).flatMap(
      ([_, pair]: [string, RetailConfig]) => {
        return [
          pair.actTemplateFL,
          pair.actTemplateUL,
          pair.actTemplateIP,
          pair.reportTemplate,
          pair.offerTemplateFL,
          pair.offerTemplateUL,
          pair.offerTemplateIP
        ].filter((e) => e !== undefined);
      }
    );

    names.push(...Object.values(this.defaultTemplates));

    for (const name of names) {
      try {
        const offerBuffer = await this.s3.getFile(
          this.config.getOrThrow<string>('s3.buckets.templates'),
          name
        );
        this.cache.set(name, offerBuffer);
      } catch {
        try {
          const path = join(process.cwd(), `/src/data/modules/doc-template/templates/${name}`);
          this.cache.set(name, readFileSync(path));
        } catch {
          if (Object.values(this.defaultTemplates).includes(name)) {
            throw new Error(
              `Не удалось получить шаблон по умолчанию. Или загрузите ${name} или смените значение в Env`
            );
          }
        }
      }
    }
  }
}
