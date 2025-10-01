import { Injectable } from '@nestjs/common';
import { ClientInfoDataService } from '~src/data/modules/client-info/client-info-data.service';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { Maybe } from '~src/common/types/maybe';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';
import { ClientInfoData } from '~src/http/modules/clients/types/rs/client-info-data';
import { LinksService } from '~src/logic/modules/links/links.service';
import { CreateOfferLogicService } from '~src/logic/modules/create-offer/create-offer-logic.service';
import { OfferIndexEntity } from '~src/data/modules/offer-index/entities/offer-index.entity';

@Injectable()
export class ClientsOffersHttpService {
  constructor(
    private readonly clientInfoService: ClientInfoDataService,
    private readonly outboxEmitter: OutboxEmitter,
    private readonly linksService: LinksService,
    private readonly createOfferLogicService: CreateOfferLogicService
  ) {}

  @Trace('ClientsOffersHttpService.loadOfferAndEvents')
  async loadOfferAndEvents(clientInfoEntity: ClientInfoEntity, needGenerateOffer: boolean) {
    try {
      const offerIndex = await this.createOrSkipOffer(clientInfoEntity, needGenerateOffer);

      const updatedClientInfo = await this.clientInfoService.findByPrimaryKey(
        clientInfoEntity.phone,
        clientInfoEntity.retailPoint,
        clientInfoEntity.loyaltyProgram
      );

      const rsData = this.toClientInfoRsData(updatedClientInfo!);

      this.outboxEmitter.emit(EVENTS.CASHIER_OFFER_FROM_CLIENT, {
        client: clientInfoEntity,
        offerIndex,
        link: needGenerateOffer
          ? this.linksService.getOfferStaticLink(
              clientInfoEntity.phone,
              clientInfoEntity.retailPoint,
              clientInfoEntity.loyaltyProgram
            )
          : undefined
      });

      return {
        data: rsData
      };
    } catch (e) {
      await this.clientInfoService.remove(clientInfoEntity);
      throw e;
    }
  }

  @Trace('ClientsOffersHttpService.createOrSkipOffer')
  private async createOrSkipOffer(
    clientInfoEntity: ClientInfoEntity,
    hasS3Save: boolean
  ): Promise<Maybe<OfferIndexEntity>> {
    return await this.createOfferLogicService.createOfferAndMaybeGenerateDocument(
      clientInfoEntity,
      hasS3Save
    );
  }

  @Trace('ClientsOffersHttpService.toClientInfoRsData')
  toClientInfoRsData(entity: ClientInfoEntity): ClientInfoData {
    const offer = entity.offers
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .find((e) => e.isActual);

    const offerLink = offer?.hasS3Save
      ? this.linksService.getOfferStaticLink(
          entity.phone,
          entity.retailPoint,
          entity.loyaltyProgram
        )
      : undefined;

    const offerData = offer
      ? {
          offerLink,
          code: offer.numberCode,
          isExternalOffer: !offer.hasS3Save,
          id: offer.id
        }
      : undefined;

    return {
      loyaltyProgram: entity.loyaltyProgram,
      retailPoint: entity.retailPoint,
      uuid: entity.uuid,
      phone: entity.phone,
      createdAt: entity.createdAt,
      offer: offerData
    };
  }
}
