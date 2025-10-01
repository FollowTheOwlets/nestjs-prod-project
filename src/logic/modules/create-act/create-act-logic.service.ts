import { Injectable } from '@nestjs/common';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';
import { Maybe } from '~src/common/types/maybe';
import { ActRsDto } from '~src/http/modules/act/dto/act-rs.dto';

import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { ActDataService } from '~src/data/modules/act/act-data.service';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';
import { PdfService } from '~src/logic/modules/pdf/pdf.service';
import { ActS3DataService } from '~src/data/modules/act/act-s3-data.service';
import { OfferIndexEntity } from '~src/data/modules/offer-index/entities/offer-index.entity';
import { LinksService } from '~src/logic/modules/links/links.service';
import { ClientInfoDataService } from '~src/data/modules/client-info/client-info-data.service';
import { CustomNotFoundException } from '~src/http/filter/http-exceptions.type';

@Injectable()
export class CreateActLogicService {
  constructor(
    private readonly actDataService: ActDataService,
    private readonly clientInfoDataService: ClientInfoDataService,
    private readonly eventEmitter: OutboxEmitter,
    private readonly pdfService: PdfService,
    private readonly actS3DataService: ActS3DataService,
    private readonly linksService: LinksService
  ) {}

  @Trace('CreateActService.createAct')
  async createAct(
    offer: OfferIndexEntity,
    payments: PaymentEntity[],
    clientPartial: ClientInfoEntity
  ): Promise<Maybe<ActRsDto>> {
    const client = await this.clientInfoDataService.findByPrimaryKey(
      clientPartial.phone,
      clientPartial.retailPoint,
      clientPartial.loyaltyProgram
    );
    if (client === null) {
      throw new CustomNotFoundException(
        'При создании акта неполучилось дополучить данные из таблиц FL UL IP',
        'NTF-INF'
      );
    }

    const entity = await this.actDataService.createActForPayments(payments);
    try {
      const buffer = Buffer.from(
        await this.pdfService.generateActByPayments(entity, client, offer)
      );

      await this.actS3DataService.uploadFile(`${entity.id}`, buffer);
      const link = this.linksService.getActStaticLink(entity.id);

      this.eventEmitter.emit(EVENTS.CLIENT_ACT_NEW, {
        act: entity,
        client: client,
        link
      });

      return {
        data: {
          id: entity.id,
          createdAt: entity.createdAt,
          signAt: entity.signAt || null,
          status: entity.status,
          link,
          paymentsIds: entity.payments.map((payment) => payment.id)
        }
      };
    } catch (error) {
      await this.actDataService.remove(entity);
      throw error;
    }
  }
}
