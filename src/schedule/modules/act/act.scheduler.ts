import { Injectable } from '@nestjs/common';
import { ActDataService } from '~src/data/modules/act/act-data.service';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { ActEntity } from '~src/data/modules/act/entities/act.entity';
import { DateUtils } from '~src/utils/date.utils';
import { AbstractScheduler } from '~src/schedule/abstract/abstract.scheduler';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';
import { PaymentDataService } from '~src/data/modules/payment/payment-data.service';
import { CreateActLogicService } from '~src/logic/modules/create-act/create-act-logic.service';
import { OfferIndexDataService } from '~src/data/modules/offer-index/offer-index-data.service';
import { sleep } from '~src/utils/funcs/sleep';
import { LinksService } from '~src/logic/modules/links/links.service';

@Injectable()
export class ActScheduler extends AbstractScheduler {
  constructor(
    private readonly actDataService: ActDataService,
    private readonly paymentDataService: PaymentDataService,
    private readonly eventEmitter: OutboxEmitter,
    private readonly offerIndexDataService: OfferIndexDataService,
    private readonly createActService: CreateActLogicService,
    private readonly linksService: LinksService
  ) {
    super();
  }

  /**
   * Выставление актов
   */
  async handleCreateActs() {
    const dayOfMonth = this.config.getOrThrow<string>('schedule.create-act.day-of-month');
    const time = this.config.getOrThrow<string>('schedule.create-act.time');
    const endDate = DateUtils.buildScheduledDate(dayOfMonth, time);
    const delays = this.config.getOrThrow<Record<string, number>>('schedule.create-act.delays');

    const limit = this.config.getOrThrow<number>('schedule.create-act.act-limit');
    let offset = 0;

    while (true) {
      const paymentClientPhones =
        await this.paymentDataService.findDistinctClientPhonesByPaymentAtBefore(
          endDate,
          limit,
          offset
        );

      for (const phone of paymentClientPhones) {
        const offers = await this.offerIndexDataService.findOffersByPhone(phone);
        if (offers.length === 0) {
          this.logger.error(
            'Попытка выписать акт на пользователя у которого не принята оферта: ' + phone
          );
          continue;
        }

        const paymentEntities =
          await this.paymentDataService.findAllByClientPhoneAndPaymentAtBetweenWhereStatusIsDone(
            phone,
            {
              endDate
            }
          );

        if (paymentEntities.length === 0) {
          continue;
        }

        await this.createActService.createAct(
          offers[0],
          paymentEntities,
          paymentEntities[0].account.client
        );
        await sleep(delays['between-events']);
      }

      offset += paymentClientPhones.length;
      if (paymentClientPhones.length < limit) {
        break;
      }
      await sleep(delays['between-batch']);
    }
  }

  /**
   * Авто подписание актов выполненных работ
   */
  async handleAutoCloseActs() {
    const autoSignDayDelay = this.config.getOrThrow<number>(
      'schedule.act-auto-sign.auto-sign-days-delay'
    );
    const limit = this.config.get('schedule.act-auto-sign.auto-sign-limit');
    const givenAtBefore = DateUtils.before(autoSignDayDelay);

    const acts = await this.actDataService.findAllWaitActsBefore(givenAtBefore, limit);
    acts.forEach((act: ActEntity) => {
      this.eventEmitter.emit(EVENTS.CASHIER_ACT_AUTO_CLOSE, {
        act,
        link: this.linksService.getActStaticLink(act.id)
      });
    });
  }

  schedulers(): Record<string, () => Promise<void>> {
    return {
      'schedule.act-auto-sign': () => this.handleAutoCloseActs(),
      'schedule.create-act': () => this.handleCreateActs()
    };
  }
}
