import { Injectable } from '@nestjs/common';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { PaymentDataService } from '~src/data/modules/payment/payment-data.service';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { AbstractScheduler } from '~src/schedule/abstract/abstract.scheduler';
import { DateUtils } from '~src/utils/date.utils';
import { sleep } from '~src/utils/funcs/sleep';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';

@Injectable()
export class CashierPaymentScheduler extends AbstractScheduler {
  constructor(
    private readonly paymentDataService: PaymentDataService,
    private readonly eventEmitter: OutboxEmitter
  ) {
    super();
  }

  /**
   * Уведомление о пропущенных платежах кассиру
   */
  async sendNotifiesAboutExpirePaymentsToCashier() {
    const limit = this.config.getOrThrow<number>(
      'schedule.send-cashier-expire-payments.payments-limit'
    );
    const delays = this.config.getOrThrow<Record<string, number>>(
      'schedule.send-cashier-expire-payments.delays'
    );

    const { startOfDay } = DateUtils.getMoscowDayRange(
      DateUtils.before(delays['min-expire-days'] + delays['count-days'] - 1)
    );
    const { endOfDay } = DateUtils.getMoscowDayRange(DateUtils.before(delays['min-expire-days']));
    let offset = 0;

    while (true) {
      const cashierInfoToPayments =
        await this.paymentDataService.findAllByStatusAndPlannedDateBetweenGroupByCahierInfo(
          PaymentStatus.GIVE,
          startOfDay,
          endOfDay,
          limit,
          offset
        );

      if (!cashierInfoToPayments || cashierInfoToPayments.length === 0) {
        break;
      }

      for (const cashierInfoToPayment of cashierInfoToPayments) {
        this.eventEmitter.emit(EVENTS.CASHIER_PAYMENT_EXPIRE, {
          cashierInfo: cashierInfoToPayment.cashierInfo,
          payments: cashierInfoToPayment.paymentsGroup[PaymentStatus.GIVE]
        });
        await sleep(delays['between-events']);
      }

      await sleep(delays['between-batch']);

      offset += cashierInfoToPayments.length;
      if (cashierInfoToPayments.length < limit) {
        break;
      }
    }
  }

  schedulers(): Record<string, () => Promise<void>> {
    return {
      'schedule.send-cashier-expire-payments': () => this.sendNotifiesAboutExpirePaymentsToCashier()
    };
  }
}
