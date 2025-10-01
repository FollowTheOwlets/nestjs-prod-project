import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CashierApi } from '~src/http/external-client/api/cashier/cashier.api';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { WithOutboxEventsBase } from '~src/events/base/with-outbox-events-base';
import { OutboxEvent } from '~src/events/decorator/outbox-event.decorator';
import { EmitArgs } from '~src/events/types/emit-args';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { PaymentDataService } from '~src/data/modules/payment/payment-data.service';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { CashierMessageFactory } from '~src/events/modules/cashier-events/factory/cashier-message.factory';
import { CreateOfferLogicService } from '~src/logic/modules/create-offer/create-offer-logic.service';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';
import { WithoutOutbox } from '~src/events/decorator/without-outbox.decorator';
import { AccountDataService } from '~src/data/modules/account/account-data.service';
import { ActDataService } from '~src/data/modules/act/act-data.service';
import { ActStatus } from '~src/data/modules/act/enum/act-status';

@Injectable()
export class CashierEventsConsumer extends WithOutboxEventsBase {
  constructor(
    private readonly api: CashierApi,
    private readonly paymentDataService: PaymentDataService,
    private readonly actDataService: ActDataService,
    private readonly accountDataService: AccountDataService,
    private readonly emitter: OutboxEmitter,
    private readonly messageFactory: CashierMessageFactory,
    private readonly createOfferLogicService: CreateOfferLogicService
  ) {
    super();
  }

  @OnEvent(EVENTS.CASHIER_PAYMENT_DONE, { async: true })
  @Trace('EVENT: CashierEventsService.handlePaymentDone', { root: true })
  @OutboxEvent()
  async handlePaymentDone(payment: EmitArgs[EVENTS.CASHIER_PAYMENT_DONE]) {
    await this.accountDataService.maybeEndAccounts([payment.id]);

    await this.api.sendMessage({
      data: {
        event_type: EVENTS.CASHIER_PAYMENT_DONE,
        loyalty_program: payment.account.client.loyaltyProgram,
        retail_point: payment.account.client.retailPoint,
        text: this.messageFactory.paymentDone(
          payment.account.name,
          payment.account.client,
          payment.cost
        )
      }
    });
  }

  @OnEvent(EVENTS.CASHIER_PAYMENT_EXPIRE, { async: true })
  @Trace('EVENT: CashierEventsService.handlePaymentExpire', { root: true })
  @OutboxEvent()
  async handlePaymentExpire({ cashierInfo, payments }: EmitArgs[EVENTS.CASHIER_PAYMENT_EXPIRE]) {
    payments.forEach((payment) => {
      this.paymentDataService.updateStatus(payment.id, PaymentStatus.EXPIRE);
    });
    await this.accountDataService.maybeEndAccounts(payments.map((p) => p.id));

    await this.api.sendMessage({
      data: {
        event_type: EVENTS.CASHIER_PAYMENT_EXPIRE,
        loyalty_program: cashierInfo.loyaltyProgram,
        retail_point: cashierInfo.retailPoint,
        text: this.messageFactory.paymentsExpired(payments)
      }
    });
  }

  @OnEvent(EVENTS.CASHIER_OFFER_FROM_CLIENT, { async: true })
  @Trace('EVENT: CashierEventsService.handleNewOffer', { root: true })
  @OutboxEvent()
  async handleNewOffer({ client, offerIndex, link }: EmitArgs[EVENTS.CASHIER_OFFER_FROM_CLIENT]) {
    if (link && offerIndex) {
      try {
        await this.createOfferLogicService.generateOfferDocument(client, offerIndex);
      } catch (error) {
        this.emitter.emit(EVENTS.CASHIER_EXCEPTION, {
          error,
          loyaltyProgram: client.loyaltyProgram,
          retailPoint: client.retailPoint
        });
        throw error;
      }
    }

    await this.api.sendMessage({
      data: {
        event_type: EVENTS.CASHIER_OFFER_FROM_CLIENT,
        loyalty_program: client.loyaltyProgram,
        retail_point: client.retailPoint,
        text: this.messageFactory.newOffer(client, link)
      }
    });
  }

  @OnEvent(EVENTS.CASHIER_ACT_AUTO_CLOSE, { async: true })
  @Trace('EVENT: CashierEventsService.handleActAutoClose')
  @OutboxEvent()
  async handleActAutoClose({ act, link }: EmitArgs[EVENTS.CASHIER_ACT_AUTO_CLOSE]) {
    await this.actDataService.updateActStatus(act.id, ActStatus.AUTO_SIGN);
    await this.api.sendMessage({
      data: {
        event_type: EVENTS.CASHIER_ACT_AUTO_CLOSE,
        loyalty_program: act.payments[0].account.client.loyaltyProgram,
        retail_point: act.payments[0].account.client.retailPoint,
        text: this.messageFactory.autoCloseAct(link)
      }
    });
  }

  @OnEvent(EVENTS.CASHIER_ACT_CLOSE, { async: true })
  @Trace('EVENT: CashierEventsService.handleActClose', { root: true })
  @OutboxEvent()
  async handleActClose({ act, link }: EmitArgs[EVENTS.CASHIER_ACT_CLOSE]) {
    await this.api.sendMessage({
      data: {
        event_type: EVENTS.CASHIER_ACT_CLOSE,
        loyalty_program: act.payments[0].account.client.loyaltyProgram,
        retail_point: act.payments[0].account.client.retailPoint,
        text: this.messageFactory.closeAct(act.status, link)
      }
    });
  }

  @OnEvent(EVENTS.CASHIER_EXCEPTION, { async: true })
  @Trace('EVENT: CashierEventsService.handleException', { root: true })
  @WithoutOutbox()
  async handleException({
    loyaltyProgram,
    retailPoint,
    error
  }: EmitArgs[EVENTS.CASHIER_EXCEPTION]) {
    await this.api.sendMessage({
      data: {
        event_type: EVENTS.CASHIER_EXCEPTION,
        loyalty_program: loyaltyProgram,
        retail_point: retailPoint,
        text: this.messageFactory.error(error)
      }
    });
  }
}
