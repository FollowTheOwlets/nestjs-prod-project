import { Injectable } from '@nestjs/common';
import { CreateClientFlRqDto } from '../dto/create-client-fl-rq.dto';
import { ClientInfoDataService } from '~src/data/modules/client-info/client-info-data.service';
import { SearchClientRqDto } from '~src/http/modules/clients/dto/search-client-rq.dto';
import { CreateClientRsDto } from '~src/http/modules/clients/dto/create-client-rs.dto';
import { Maybe } from '~src/common/types/maybe';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import {
  ClientInfoEntity,
  ClientInfoType
} from '~src/data/modules/client-info/entities/client-info.entity';
import { SearchClientRsDto } from '~src/http/modules/clients/dto/search-client-rs.dto';
import { ClientContextRsDto } from '~src/http/modules/clients/dto/client-context-rs.dto';
import { ClientContextLogicService } from '~src/logic/modules/client-context/client-context-logic.service';
import { CreateClientUlRqDto } from '~src/http/modules/clients/dto/create-client-ul-rq.dto';
import { ClientsOffersHttpService } from '~src/http/modules/clients/services/clients-offers-http.service';
import { CreateClientIpRqDto } from '~src/http/modules/clients/dto/create-client-ip-rq.dto';

@Injectable()
export class ClientsHttpService {
  constructor(
    private readonly clientInfoDataService: ClientInfoDataService,
    private readonly clientsOffersHttpService: ClientsOffersHttpService,
    private readonly contextService: ClientContextLogicService
  ) {}

  @Trace('ClientsService.createFL')
  async createFL(createUserDto: CreateClientFlRqDto): Promise<Maybe<CreateClientRsDto>> {
    const rqData = createUserDto.data;
    const clientInfoEntity = await this.clientInfoDataService.create(
      this.extractClientBase(rqData, ClientInfoType.FL),
      {
        firstName: rqData.firstName,
        lastName: rqData.lastName,
        phone: rqData.phone,
        middleName: rqData.middleName,
        birthdayDate: rqData.birthdayDate,
        ...rqData.passportData
      }
    );
    return await this.clientsOffersHttpService.loadOfferAndEvents(
      clientInfoEntity,
      rqData.needGenerateOffer
    );
  }

  @Trace('ClientsService.createUL')
  async createUL(createUserDto: CreateClientUlRqDto) {
    const rqData = createUserDto.data;
    const clientInfoEntity = await this.clientInfoDataService.create(
      this.extractClientBase(rqData, ClientInfoType.UL),
      {
        entityForm: rqData.entityForm,
        fullName: rqData.fullName,
        inn: rqData.inn,
        kpp: rqData.kpp,
        ogrn: rqData.ogrn,
        legalAddress: rqData.legalAddress,
        signerPosition: rqData.signerPosition,
        signerFio: rqData.signerFio,
        actingOn: rqData.actingOn,
        settlementAccount: rqData.settlementAccount,
        bankBik: rqData.bankBik,
        bankName: rqData.bankName,
        correspondentAccount: rqData.correspondentAccount
      }
    );
    return await this.clientsOffersHttpService.loadOfferAndEvents(
      clientInfoEntity,
      rqData.needGenerateOffer
    );
  }

  @Trace('ClientsService.createUL')
  async createIP(createUserDto: CreateClientIpRqDto) {
    const rqData = createUserDto.data;
    const clientInfoEntity = await this.clientInfoDataService.create(
      this.extractClientBase(rqData, ClientInfoType.IP),
      {
        fullName: rqData.fullName,
        inn: rqData.inn,
        ogrnip: rqData.ogrnip,
        registrationAddress: rqData.registrationAddress,
        settlementAccount: rqData.settlementAccount,
        bankBik: rqData.bankBik,
        bankName: rqData.bankName,
        correspondentAccount: rqData.correspondentAccount
      }
    );
    return await this.clientsOffersHttpService.loadOfferAndEvents(
      clientInfoEntity,
      rqData.needGenerateOffer
    );
  }

  /**
   * @deprecated
   * @param searchDto
   */
  @Trace('ClientsService.search')
  async search(searchDto: SearchClientRqDto): Promise<SearchClientRsDto> {
    const { data, _pagination } = searchDto;
    const { phone, firstName, middleName, lastName, loyaltyProgram, retailPoint } = data;
    const limit = _pagination.size;
    const offset = _pagination.page * _pagination.size;

    const result = await this.clientInfoDataService.findAllByUserInfoPartialLimitOffset(
      loyaltyProgram,
      retailPoint,
      limit,
      offset
    );

    return {
      data: result
        .filter((e) => {
          const fl = e.flInfo;
          if (!fl) return false;
          return (
            (!phone || fl.phone === phone) &&
            (!firstName || fl.firstName === firstName) &&
            (!middleName || fl.middleName === middleName) &&
            (!lastName || fl.lastName === lastName)
          );
        })
        .map((e) => this.clientsOffersHttpService.toClientInfoRsData(e)),
      _pagination
    };
  }

  @Trace('ClientsService.getClientContext')
  async getClientContext(phone: string): Promise<ClientContextRsDto> {
    return {
      data: await this.contextService.getContext(phone)
    };
  }

  @Trace('ClientsService.extractClientBase')
  extractClientBase(
    rqData: Partial<ClientInfoEntity>,
    type: ClientInfoType
  ): Partial<ClientInfoEntity> {
    return {
      phone: rqData.phone,
      retailPoint: rqData.retailPoint,
      loyaltyProgram: rqData.loyaltyProgram,
      clientType: type
    };
  }
}
