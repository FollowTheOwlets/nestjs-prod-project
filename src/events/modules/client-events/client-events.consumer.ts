import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ClientApi } from '~src/http/external-client/api/client/client.api';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { ActDataService } from '~src/data/modules/act/act-data.service';
import { ActStatus } from '~src/data/modules/act/enum/act-status';
import { PaymentDataService } from '~src/data/modules/payment/payment-data.service';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { WithOutboxEventsBase } from '~src/events/base/with-outbox-events-base';
import { OutboxEvent } from '~src/events/decorator/outbox-event.decorator';
import { EmitArgs } from '~src/events/types/emit-args';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { ClientMessageFactory } from '~src/events/modules/client-events/factory/client-message.factory';
import { PayApi } from '~src/http/external-client/api/pay/pay.api';
import { WithoutOutbox } from '~src/events/decorator/without-outbox.decorator';
import { RetailConfigDataService } from '~src/data/modules/retail-config/retail-config-data.service';

@Injectable()
export class ClientEventsConsumer extends WithOutboxEventsBase {
  constructor(
    private readonly clientApi: ClientApi,
    private readonly payApi: PayApi,
    private readonly actDataService: ActDataService,
    private readonly paymentDataService: PaymentDataService,
    private readonly messageFactory: ClientMessageFactory,
    private readonly retailConfigService: RetailConfigDataService
  ) {
    super();
  }

  @OnEvent(EVENTS.CLIENT_ACCOUNT_NEW, { async: true })
  @Trace('EVENT: ClientEventsService.handleNewAccount', { root: true })
  @OutboxEvent()
  async handleNewAccount(account: EmitArgs[EVENTS.CLIENT_ACCOUNT_NEW]) {
    await this.clientApi.sendMessage({
      data: {
        event_type: EVENTS.CLIENT_ACCOUNT_NEW,
        phone: account.client.phone,
        retail_point: account.client.retailPoint,
        loyalty_program: account.client.loyaltyProgram,
        text: this.messageFactory.newAccount(account.name)
      }
    });
  }

  @OnEvent(EVENTS.CLIENT_ACCOUNT_PATCH, { async: true })
  @Trace('EVENT: ClientEventsService.handleNewAccount', { root: true })
  @OutboxEvent()
  async handlePatchAccount({ account, firstUpdate }: EmitArgs[EVENTS.CLIENT_ACCOUNT_PATCH]) {
    await this.clientApi.sendMessage({
      data: {
        event_type: EVENTS.CLIENT_ACCOUNT_PATCH,
        phone: account.client.phone,
        retail_point: account.client.retailPoint,
        loyalty_program: account.client.loyaltyProgram,
        text: this.messageFactory.updateAccount(account.name, firstUpdate)
      }
    });
  }

  @OnEvent(EVENTS.CLIENT_PAYMENT_GIVEN, { async: true })
  @Trace('EVENT: ClientEventsService.handlePaymentGiven', { root: true })
  @OutboxEvent()
  async handlePaymentGiven(payment: EmitArgs[EVENTS.CLIENT_PAYMENT_GIVEN]) {
    const client = payment.account.client;
    const config = this.retailConfigService.get(client.retailPoint, client.loyaltyProgram);

    const axiosResult = await this.payApi.createExternalPayment(payment);
    const payLink = axiosResult.data.data.formUrl;

    this.logger.debug(`Для payment id: ${payment.id} получена ссылка на оплату ${payLink}`);

    await this.clientApi.sendMessage({
      data: {
        event_type: EVENTS.CLIENT_PAYMENT_GIVEN,
        phone: payment.account.client.phone,
        retail_point: payment.account.client.retailPoint,
        loyalty_program: payment.account.client.loyaltyProgram,
        text: this.messageFactory.paymentGiven(
          payment.account.name,
          payment.account.id,
          payment.account.type,
          payment.cost,
          config.commissions,
          payLink
        )
      }
    });
    await this.paymentDataService.updateStatus(payment.id, PaymentStatus.GIVE);
  }

  @OnEvent(EVENTS.CLIENT_PAYMENT_EXPIRE, { async: true })
  @Trace('EVENT: ClientEventsService.handleExpirePayment', { root: true })
  @OutboxEvent()
  async handleExpirePayment(payment: EmitArgs[EVENTS.CLIENT_PAYMENT_EXPIRE]) {
    const axiosResult = await this.payApi.createExternalPayment(payment);
    const payLink = axiosResult.data.data.formUrl;
    const client = payment.account.client;
    const config = this.retailConfigService.get(client.retailPoint, client.loyaltyProgram);

    this.logger.debug(
      `Для просроченного payment id: ${payment.id} получена ссылка на оплату ${payLink}`
    );

    await this.clientApi.sendMessage({
      data: {
        event_type: EVENTS.CLIENT_PAYMENT_EXPIRE,
        phone: client.phone,
        retail_point: client.retailPoint,
        loyalty_program: client.loyaltyProgram,
        text: this.messageFactory.expirePayment(
          payment.account.name,
          payment.account.id,
          payment.account.type,
          payment.cost,
          config.commissions,
          payLink
        )
      }
    });
  }

  @OnEvent(EVENTS.CLIENT_ACT_NEW, { async: true })
  @Trace('EVENT: ClientEventsService.handleActNew', { root: true })
  @OutboxEvent()
  async handleActNew({ client, act, link }: EmitArgs[EVENTS.CLIENT_ACT_NEW]) {
    await this.clientApi.sendMessageAboutNewAct({
      phone: client.phone,
      data: {
        act_link: link,
        act_number: act.id,
        retail_point: client.retailPoint,
        loyalty_program: client.loyaltyProgram
      }
    });
    await this.actDataService.updateActStatus(act.id, ActStatus.WAIT);
  }

  @OnEvent(EVENTS.CLIENT_OFFER_CLOSE, { async: true })
  @Trace('EVENT: ClientEventsService.handleCloseOffer', { root: true })
  @OutboxEvent()
  async handleCloseOffer({ offerIndex }: EmitArgs[EVENTS.CLIENT_OFFER_CLOSE]) {
    await this.clientApi.sendMessage({
      data: {
        event_type: EVENTS.CLIENT_OFFER_CLOSE,
        phone: offerIndex.clientPhone,
        retail_point: offerIndex.retailPoint,
        loyalty_program: offerIndex.loyaltyProgram,
        text: this.messageFactory.closeOffer(offerIndex)
      }
    });
  }

  @OnEvent(EVENTS.CLIENT_EXCEPTION, { async: true })
  @Trace('EVENT: ClientEventsService.handleException', { root: true })
  @WithoutOutbox()
  async handleException({ client, error }: EmitArgs[EVENTS.CLIENT_EXCEPTION]) {
    await this.clientApi.sendMessage({
      data: {
        event_type: EVENTS.CLIENT_EXCEPTION,
        phone: client.phone,
        retail_point: client.retailPoint,
        loyalty_program: client.loyaltyProgram,
        text: this.messageFactory.error(error)
      }
    });
  }
}
