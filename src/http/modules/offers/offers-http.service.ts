import { ConflictException, Injectable } from '@nestjs/common';
import { CreateOfferRqDto } from './dto/create-offer-rq.dto';
import { ClientInfoDataService } from '~src/data/modules/client-info/client-info-data.service';
import { OfferIndexDataService } from '~src/data/modules/offer-index/offer-index-data.service';
import { RetailConfigDataService } from '~src/data/modules/retail-config/retail-config-data.service';
import { CustomNotFoundException } from '~src/http/filter/http-exceptions.type';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { SearchOffersRsDto } from '~src/http/modules/offers/dto/search-offers-rs.dto';
import { CreateOfferLogicService } from '~src/logic/modules/create-offer/create-offer-logic.service';
import { SearchOffersRqDto } from '~src/http/modules/offers/dto/search-offers-rq.dto';
import { AccountDisableLogicService } from '~src/logic/modules/account-desable/account-disable-logic.service';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { AccountDisableType } from '~src/http/modules/offers/types/account-disable-type';
import { AccountType } from '~src/data/modules/account/enum/account-type';

@Injectable()
export class OffersHttpService {
  constructor(
    private readonly offerIndexDataService: OfferIndexDataService,
    private readonly clientInfoDataService: ClientInfoDataService,
    private readonly retailConfigDataService: RetailConfigDataService,
    private readonly outboxEmitter: OutboxEmitter,
    private readonly createOfferLogicService: CreateOfferLogicService,
    private readonly accountDisableService: AccountDisableLogicService
  ) {}

  @Trace('OffersHttpService.create')
  async create({ data }: CreateOfferRqDto, hasS3Save = false) {
    const { phone, loyaltyProgram, retailPoint } = data;

    const config = this.retailConfigDataService.get(retailPoint, loyaltyProgram);

    if (!config.hasCustomOfferIndex) {
      throw new ConflictException(
        'Нельзя привязать договор (оферту) для точки, которая не поддерживает собственную систему номеров'
      );
    }
    const client = await this.clientInfoDataService.findByPrimaryKey(
      phone,
      retailPoint,
      loyaltyProgram
    );

    if (!client) {
      throw new CustomNotFoundException(
        'Не найдена сущность пользователя для привязки оферты',
        'OFU-NTF'
      );
    }

    await this.createOfferLogicService.createOfferAndMaybeGenerateDocument(
      client,
      hasS3Save,
      data.uniqueOfferCode,
      data.offerCreateDate
    );
  }

  @Trace('OffersHttpService.remove')
  async remove(id: number, accountDisableType: AccountDisableType) {
    const offer = await this.offerIndexDataService.findOfferById(id);

    if (!offer || !offer.isActual) {
      throw new CustomNotFoundException(
        'Не найдена сущность оферты (Или она уже отключена)',
        'OFU-NTF'
      );
    }

    const types: AccountType[] = [];

    switch (accountDisableType) {
      case AccountDisableType.ALL:
        types.push(AccountType.REGULAR);
        types.push(AccountType.SINGLE);
        break;
      case AccountDisableType.REGULAR:
        types.push(AccountType.REGULAR);
        break;
      case AccountDisableType.SINGLE:
        types.push(AccountType.SINGLE);
    }

    await this.accountDisableService.disableAccounts(
      offer.clientPhone,
      offer.retailPoint,
      offer.loyaltyProgram,
      types
    );

    await this.offerIndexDataService.softRemove(offer);

    this.outboxEmitter.emit(EVENTS.CLIENT_OFFER_CLOSE, {
      offerIndex: offer
    });
  }

  @Trace('OffersHttpService.findAllByUser')
  async findAllByUser({ data, _pagination }: SearchOffersRqDto): Promise<SearchOffersRsDto> {
    const limit = _pagination.size;
    const offset = _pagination.page * _pagination.size;

    const entities =
      await this.offerIndexDataService.findOffersByPhoneAndRetailPointAndLoyaltyProgram(
        data.phone,
        data.retailPoint,
        data.loyaltyProgram,
        limit,
        offset
      );

    return {
      data: entities.map((entity) => ({
        id: entity.id,
        createdAt: entity.createdAt,
        code: entity.numberCode
      })),
      _pagination
    };
  }
}
