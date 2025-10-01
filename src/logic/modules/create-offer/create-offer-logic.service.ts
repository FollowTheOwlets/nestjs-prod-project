import { ConflictException, Injectable } from '@nestjs/common';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';
import { OfferIndexEntity } from '~src/data/modules/offer-index/entities/offer-index.entity';
import { RetailConfigDataService } from '~src/data/modules/retail-config/retail-config-data.service';
import { OfferIndexDataService } from '~src/data/modules/offer-index/offer-index-data.service';
import { PdfService } from '~src/logic/modules/pdf/pdf.service';
import { OfferS3DataService } from '~src/data/modules/offer-index/offer-s3-data.service';
import { Maybe } from '~src/common/types/maybe';

@Injectable()
export class CreateOfferLogicService {
  constructor(
    private readonly retailConfig: RetailConfigDataService,
    private readonly offerIndexDataService: OfferIndexDataService,
    private readonly pdfService: PdfService,
    private readonly offerS3DataService: OfferS3DataService
  ) {}

  @Trace('CreateOfferLogicService.createOfferAndMaybeGenerateDocument')
  async createOfferAndMaybeGenerateDocument(
    client: ClientInfoEntity,
    hasS3Save: boolean,
    number?: string,
    createdAt?: Date
  ): Promise<Maybe<OfferIndexEntity>> {
    const config = this.retailConfig.get(client.retailPoint, client.loyaltyProgram);

    if (config.hasCustomOfferIndex && hasS3Save) {
      throw new ConflictException(
        'Для точек c собственной системой номеров договоров (оферт) генерация запрещена'
      );
    }

    if (!config.hasCustomOfferIndex && !hasS3Save) {
      throw new ConflictException(
        'Для точек без собственной системы номеров договоров (оферт) генерация обязательна'
      );
    }

    if (config.hasCustomOfferIndex && !number) {
      return;
    }

    const numberCode: string = config.hasCustomOfferIndex ? number! : config.offerIndex + 1 + '';

    const oldOffer =
      await this.offerIndexDataService.findActualOfferByPhoneAndRetailPointAndLoyaltyProgram(
        client.phone,
        client.retailPoint,
        client.loyaltyProgram
      );

    if (oldOffer) {
      await this.offerIndexDataService.softRemove(oldOffer);
    }

    const maybeExist =
      await this.offerIndexDataService.findOfferByCodeAndRetailPointAndLoyaltyProgram(
        numberCode,
        client.retailPoint,
        client.loyaltyProgram
      );

    if (maybeExist && config.hasCustomOfferIndex) {
      throw new ConflictException(
        `У точки ${client.retailPoint} ${client.loyaltyProgram} уже существует оферта ${numberCode}`
      );
    }

    const finalNumberCode = maybeExist
      ? (await this.getLastNumberCode(client.retailPoint, client.loyaltyProgram)) + 1 + ''
      : numberCode;

    const entity = await this.offerIndexDataService.create(
      client,
      hasS3Save,
      finalNumberCode,
      createdAt
    );

    await this.retailConfig.upsert({
      ...config,
      offerIndex: config.hasCustomOfferIndex ? config.offerIndex + 1 : parseInt(finalNumberCode, 10)
    });

    return entity;
  }

  @Trace('CreateOfferLogicService.generateOfferDocument')
  async generateOfferDocument(
    clientInfoEntity: ClientInfoEntity,
    offerIndex: OfferIndexEntity
  ): Promise<string> {
    try {
      const buffer = await this.pdfService.generateOffer(clientInfoEntity, offerIndex.numberCode);

      await this.offerS3DataService.uploadFile(offerIndex, clientInfoEntity, buffer);

      return offerIndex.numberCode;
    } catch (e) {
      await this.rollback(offerIndex, clientInfoEntity);
      throw e;
    }
  }

  @Trace('CreateOfferLogicService.rollback')
  async rollback(offer: OfferIndexEntity, _client: ClientInfoEntity) {
    //await this.offerS3DataService.removeFile(offer, client);

    const config = this.retailConfig.get(offer.retailPoint, offer.loyaltyProgram);

    await this.retailConfig.upsert({
      ...config,
      offerIndex: config.offerIndex + 1
    });

    await this.offerIndexDataService.remove(offer);
  }

  @Trace('CreateOfferLogicService.getLastNumberCode')
  private async getLastNumberCode(retailPoint: string, loyaltyProgram: string) {
    const lastOffer = await this.offerIndexDataService.findLastOfferByRetailPointAndLoyaltyProgram(
      retailPoint,
      loyaltyProgram
    );

    if (!lastOffer) {
      return 0;
    }

    return parseInt(lastOffer!.numberCode, 10);
  }
}
