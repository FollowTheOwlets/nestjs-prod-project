import { Injectable } from '@nestjs/common';
import { ClientInfoDataService } from '~src/data/modules/client-info/client-info-data.service';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import {
  SearchClientRsV2Data,
  SearchClientV2RsDto
} from '~src/http/modules/clients/dto/search-client-v2-rs.dto';
import { SearchClientV2RqDto } from '~src/http/modules/clients/dto/search-client-rq.v2.dto';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';
import { LinksService } from '~src/logic/modules/links/links.service';
import { ClientContextLogicService } from '~src/logic/modules/client-context/client-context-logic.service';
import { ClientContextV2RsDto } from '~src/http/modules/clients/dto/client-context-v2-rs.dto';

@Injectable()
export class ClientsHttpV2Service {
  constructor(
    private readonly clientInfoDataService: ClientInfoDataService,
    private readonly linksService: LinksService,
    private readonly contextService: ClientContextLogicService
  ) {}

  @Trace('ClientsHttpV2Service.search')
  async search(searchDto: SearchClientV2RqDto): Promise<SearchClientV2RsDto> {
    const { data, _pagination } = searchDto;
    const { loyaltyProgram, retailPoint } = data;
    const limit = _pagination.size;
    const offset = _pagination.page * _pagination.size;

    const result = await this.clientInfoDataService.findAllByUserInfoPartialLimitOffset(
      loyaltyProgram,
      retailPoint,
      limit,
      offset
    );

    return {
      data: result.map((e) => this.toClientInfoRsData(e)),
      _pagination
    };
  }

  @Trace('ClientsHttpV2Service.toClientInfoRsData')
  toClientInfoRsData(entity: ClientInfoEntity): SearchClientRsV2Data {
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
      clientType: entity.clientType,
      firstName: entity.flInfo?.firstName,
      middleName: entity.flInfo?.middleName,
      lastName: entity.flInfo?.lastName,
      inn: entity.ulInfo?.inn || entity.ipInfo?.inn,
      organizationName: entity.ulInfo?.fullName || entity.ipInfo?.fullName,
      phone: entity.phone,
      createdAt: entity.createdAt,
      offer: offerData
    };
  }

  @Trace('ClientsHttpV2Service.getClientContext')
  async getClientContext(phone: string): Promise<ClientContextV2RsDto> {
    return {
      data: Object.fromEntries(await this.contextService.getContextV2(phone))
    };
  }
}
