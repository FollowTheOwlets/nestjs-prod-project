import { Injectable } from '@nestjs/common';
import {
  CustomBadRequestException,
  CustomNotFoundException
} from '~src/http/filter/http-exceptions.type';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { OfferS3DataService } from '~src/data/modules/offer-index/offer-s3-data.service';
import { ActS3DataService } from '~src/data/modules/act/act-s3-data.service';
import { RetailConfigDataService } from '~src/data/modules/retail-config/retail-config-data.service';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly offerS3DataService: OfferS3DataService,
    private readonly actS3DataService: ActS3DataService,
    private readonly retailConfigDataService: RetailConfigDataService
  ) {}

  @Trace('DocumentsService.getActualOffer')
  async getActualOffer(phone: string, retailPoint: string, loyaltyProgram: string) {
    const config = this.retailConfigDataService.get(retailPoint, loyaltyProgram);

    if (config.hasCustomOfferIndex) {
      throw new CustomBadRequestException(
        `У точки ${retailPoint} собственная система договоров (оферт)`,
        'RP-CSM'
      );
    }

    const link = await this.offerS3DataService.getViewLink(phone, retailPoint, loyaltyProgram);
    if (!link) {
      throw new CustomNotFoundException(
        `Не найден договор (оферта) для пользователя с номером ${phone} для точки ${retailPoint}`,
        'OFR-NTF'
      );
    }
    return link;
  }

  @Trace('DocumentsService.getAct')
  async getAct(id: number) {
    const link = await this.actS3DataService.getViewLink(id);
    if (!link) {
      throw new CustomNotFoundException(`Не найден акт с id ${id}`, 'OFR-NTF');
    }
    return link;
  }
}
