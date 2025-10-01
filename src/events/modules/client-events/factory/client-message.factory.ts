import { Injectable } from '@nestjs/common';
import { AccountType } from '~src/data/modules/account/enum/account-type';
import { MonthNameFactory } from '~src/events/modules/client-events/factory/month-name.factory';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { CustomInternalServerException } from '~src/http/filter/http-exceptions.type';
import { OfferIndexEntity } from '~src/data/modules/offer-index/entities/offer-index.entity';
import { RetailConfigCommission } from '~src/data/modules/retail-config/schemas/retail-config';

@Injectable()
export class ClientMessageFactory {
  expirePayment(
    name: string,
    id: number,
    accountType: AccountType,
    cost: number,
    commissions: RetailConfigCommission[],
    payLink: string
  ) {
    const startRaw =
      accountType === AccountType.REGULAR
        ? `Уведомляем Вас о том, что регулярный платёж согласно оферте ещё не был оплачен. Пожалуйста, оплатите.\n`
        : `Уведомляем Вас о том, что по счету "${name}" ещё не была произведена оплата. Пожалуйста, оплатите.\n`;

    return this.paymentInfo(startRaw, id, cost, commissions, payLink);
  }

  newAct(link: string) {
    return (
      'Ознакомьтесь, пожалуйста, с перечнем услуг оказанных за прошедший месяц и подпишите акт.\n' +
      'Если есть замечания, свяжитесь с сотрудником компании. ' +
      ' \n' +
      `Ссылка на документ: ${link}`
    );
  }

  paymentGiven(
    name: string,
    id: number,
    accountType: AccountType,
    cost: number,
    commissions: RetailConfigCommission[],
    payLink: string
  ) {
    const startRaw =
      accountType === AccountType.REGULAR
        ? `Регулярный платёж согласно оферте, пожалуйста, оплатите.\n\n`
        : `Вам выписан счёт "${name}", пожалуйста, оплатите.\n\n`;

    return this.paymentInfo(startRaw, id, cost, commissions, payLink);
  }

  newAccount(name: string) {
    return `Уведомление о создании счёта "${name}"`;
  }

  updateAccount(name: string, firstUpdate: PaymentEntity) {
    return (
      `Уведомление о обновлении счёта "${name}. \n` +
      `Изменения вступят в силу с ${MonthNameFactory.get(firstUpdate.plannedDate)}. \n` +
      `Основной платеж: ${firstUpdate.cost} Число: ${firstUpdate.plannedDate.getDate()} \n` +
      `----` +
      `{{${firstUpdate.plannedDate.toISOString()}}}`
    );
  }

  error(error: CustomInternalServerException | Error) {
    return (
      `Произошла непредвиденная ошибка. \n` +
      `Передайте следующий код тех. поддержке: ${error instanceof CustomInternalServerException ? error.getErrorCode() : error.message}`
    );
  }

  closeOffer(offerIndex: OfferIndexEntity) {
    return `Договор ${offerIndex.numberCode} с Вами расторгнут.`;
  }

  private paymentInfo(
    startRaw: string,
    id: number,
    cost: number,
    commissions: RetailConfigCommission[],
    payLink: string
  ) {
    const commissionsRaws = commissions.map(
      (c) => `${c.name}: ${((cost * c.value) / 100).toFixed(2)} р.`
    );

    return (
      startRaw +
      `Номер: ${id}.\n` +
      `Размер платежа: ${cost.toFixed(2)} р.\n` +
      commissionsRaws.join('\n') +
      `\nОбщая сумма к оплате: ${commissions.reduce((a, v) => a + (a * v.value) / 100, cost).toFixed(2)} р.\n` +
      `\nСсылка на оплату: ${payLink}`
    );
  }
}
