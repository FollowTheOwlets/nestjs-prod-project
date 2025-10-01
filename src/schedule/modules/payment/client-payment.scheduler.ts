import { Injectable } from '@nestjs/common';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { PaymentDataService } from '~src/data/modules/payment/payment-data.service';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { AbstractScheduler } from '~src/schedule/abstract/abstract.scheduler';
import { DateUtils } from '~src/utils/date.utils';
import { sleep } from '~src/utils/funcs/sleep';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';

@Injectable()
export class ClientPaymentScheduler extends AbstractScheduler {
  constructor(
    private readonly paymentDataService: PaymentDataService,
    private readonly eventEmitter: OutboxEmitter
  ) {
    super();
  }

  /**
   * Выдача запланированных платежей клиенту
   */
  async sendPlannedClientPayments() {
    const limit = this.config.getOrThrow<number>(
      'schedule.send-client-planned-payments.payments-limit'
    );

    const { endOfDay } = DateUtils.getMoscowDayRange(DateUtils.today());
    let offset = 0;

    while (true) {
      const payments = await this.paymentDataService.findAllByStatusAndPlannedDateInCondition(
        PaymentStatus.CREATE,
        { endDate: endOfDay },
        limit,
        offset
      );
      payments.forEach((payment: PaymentEntity) => {
        this.eventEmitter.emit(EVENTS.CLIENT_PAYMENT_GIVEN, payment);
      });

      offset += payments.length;
      if (payments.length < limit) {
        break;
      }
    }
  }

  /**
   * Уведомление о пропущенных платежах клиенту
   */
  async sendNotifiesAboutExpirePaymentsToClients() {
    const limit = this.config.getOrThrow<number>(
      'schedule.send-client-expire-payments.payments-limit'
    );
    const delays = this.config.getOrThrow<Record<string, number>>(
      'schedule.send-client-expire-payments.delays'
    );

    const { startOfDay } = DateUtils.getMoscowDayRange(
      DateUtils.before(delays['min-expire-days'] + delays['count-days'] - 1)
    );
    const { endOfDay } = DateUtils.getMoscowDayRange(DateUtils.before(delays['min-expire-days']));

    let offset = 0;

    while (true) {
      const payments = await this.paymentDataService.findAllByStatusAndPlannedDateInCondition(
        PaymentStatus.GIVE,
        {
          startDate: startOfDay,
          endDate: endOfDay
        },
        limit,
        offset
      );

      if (!payments || payments.length === 0) {
        break;
      }
      for (const payment of payments) {
        this.eventEmitter.emit(EVENTS.CLIENT_PAYMENT_EXPIRE, payment);
        await sleep(delays['between-events']);
      }

      await sleep(delays['between-batch']);

      offset += payments.length;
      if (payments.length < limit) {
        break;
      }
    }
  }

  schedulers(): Record<string, () => Promise<void>> {
    return {
      'schedule.send-client-planned-payments': () => this.sendPlannedClientPayments(),
      'schedule.send-client-expire-payments': () => this.sendNotifiesAboutExpirePaymentsToClients()
    };
  }
}
