import { Injectable } from '@nestjs/common';
import { ActRsArrayDto, ActRsDto } from '~src/http/modules/act/dto/act-rs.dto';
import { CreateActFromIdsRqDto } from '~src/http/modules/act/dto/create-act-from-ids-rq.dto';
import { ActDataService } from '~src/data/modules/act/act-data.service';
import { PaymentDataService } from '~src/data/modules/payment/payment-data.service';
import { CustomBadRequestException } from '~src/http/filter/http-exceptions.type';
import { SignActRqDto } from '~src/http/modules/act/dto/sign-act-rq.dto';
import { ActStatus } from '~src/data/modules/act/enum/act-status';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';
import { CreateActFromDatesDto } from '~src/http/modules/act/dto/create-act-from-dates-rq.dto';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';
import { OfferIndexDataService } from '~src/data/modules/offer-index/offer-index-data.service';
import { Maybe } from '~src/common/types/maybe';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { CreateActLogicService } from '~src/logic/modules/create-act/create-act-logic.service';
import { LinksService } from '~src/logic/modules/links/links.service';
import { SearchActsRqDto } from '~src/http/modules/act/dto/search-acts-rq.dto';

@Injectable()
export class ActHttpService {
  constructor(
    private readonly actDataService: ActDataService,
    private readonly paymentDataService: PaymentDataService,
    private readonly offerIndexDataService: OfferIndexDataService,
    private readonly eventEmitter: OutboxEmitter,
    private readonly createActService: CreateActLogicService,
    private readonly linksService: LinksService
  ) {}

  @Trace('ActHttpService.createFromDates')
  async createFromDates(dto: CreateActFromDatesDto): Promise<Maybe<ActRsDto>> {
    const paymentEntities =
      await this.paymentDataService.findAllByClientPhoneAndPlannedDateBetweenWhereStatusIsDone(
        dto.data.phone,
        dto.data.retailPoint,
        dto.data.loyaltyProgram,
        {
          startDate: dto.data.from,
          endDate: dto.data.to
        }
      );

    if (paymentEntities.length === 0) {
      return null;
    }

    return this.createAct(paymentEntities, paymentEntities[0].account.client);
  }

  @Trace('ActHttpService.createFromPaymentsIds')
  async createFromPaymentsIds(dto: CreateActFromIdsRqDto): Promise<Maybe<ActRsDto>> {
    const payments = await this.paymentDataService.findAllByIds(dto.data.paymentIds);

    if (payments.some((e) => e.act !== null)) {
      throw new CustomBadRequestException(
        'Одна из оплат уже содержится в одном из актов',
        'ACT-PCN'
      );
    }

    if (!payments[0].account.client) {
      throw new CustomBadRequestException(
        `К платежу ${dto.data.paymentIds[0]} не привязан не один клиент`,
        'CL-404'
      );
    }

    if (payments.some((e) => e.account.client.phone !== payments[0].account.client.phone)) {
      throw new CustomBadRequestException(
        'Невозможно создать акт из платежей разных клиентов',
        'ACT-DCL'
      );
    }

    if (payments.some((e) => e.status !== PaymentStatus.DONE)) {
      throw new CustomBadRequestException(
        'Среди платежей присутствует еще не оплаченный платеж',
        'ACT-NDN'
      );
    }

    return this.createAct(payments, payments[0].account.client);
  }

  @Trace('ActHttpService.createAct')
  async createAct(payments: PaymentEntity[], client: ClientInfoEntity): Promise<Maybe<ActRsDto>> {
    const offers = await this.offerIndexDataService.findOffersByPhone(client.phone);
    if (offers.length === 0) {
      throw new CustomBadRequestException(
        `Попытка создания акта для клиента не принявшего оферту`,
        'CL-404'
      );
    }
    return this.createActService.createAct(offers[0], payments, client);
  }

  @Trace('ActHttpService.signAct')
  async signAct(dto: SignActRqDto): Promise<ActRsDto> {
    const newStatus: ActStatus = dto.data.sign ? ActStatus.SIGN : ActStatus.ABORTED;

    const updatedAct = await this.actDataService.updateActStatus(dto.data.id, newStatus);

    if (!updatedAct) {
      throw new CustomBadRequestException('Акт с таким Id не существует', 'CL-404');
    }

    const link = this.linksService.getActStaticLink(updatedAct.id);
    this.eventEmitter.emit(EVENTS.CASHIER_ACT_CLOSE, { act: updatedAct, link });

    return {
      data: {
        id: updatedAct.id,
        createdAt: updatedAct.createdAt,
        link,
        signAt: updatedAct.signAt || null,
        status: updatedAct.status,
        paymentsIds: updatedAct.payments.map((payment) => payment.id)
      }
    };
  }

  @Trace('ActHttpService.getAll')
  async getAll(): Promise<ActRsArrayDto> {
    const acts = await this.actDataService.findAll();

    return {
      data: acts.map((act) => ({
        id: act.id,
        createdAt: act.createdAt,
        link: this.linksService.getActStaticLink(act.id),
        signAt: act.signAt || null,
        status: act.status,
        paymentsIds: act.payments.map((payment) => payment.id)
      }))
    };
  }

  @Trace('ActHttpService.getByClientInfo')
  async getByClientInfo(dto: SearchActsRqDto) {
    const acts = await this.actDataService.findAllByParams(dto.data);

    return {
      data: acts.map((act) => ({
        id: act.id,
        createdAt: act.createdAt,
        link: this.linksService.getActStaticLink(act.id),
        signAt: act.signAt || null,
        status: act.status,
        paymentsIds: act.payments.map((payment) => payment.id)
      }))
    };
  }
}
