import { Injectable } from '@nestjs/common';
import { ActStatus } from '~src/data/modules/act/enum/act-status';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';
import { AccountType } from '~src/data/modules/account/enum/account-type';
import { CustomInternalServerException } from '~src/http/filter/http-exceptions.type';

@Injectable()
export class CashierMessageFactory {
  closeAct(status: ActStatus, link: string) {
    return status === ActStatus.SIGN ? `Акт подписан ${link}` : `Акт отклонен ${link}`;
  }

  autoCloseAct(link: string) {
    return `Акт закрыт автоматически ${link}`;
  }

  newOffer(client: ClientInfoEntity, link?: string) {
    return (
      'Получена новая оферта для Клиента:\n' +
      `- : ${client.uuid}\n\n` +
      (link
        ? `Ссылка на оферту: ${link}`
        : `Чтобы закончить оформление потребуется номер и дата договора с Клиентом, перейдите в меню "Клиенты", введите номер телефона  ${client.phone} и следуйте указаниям.`)
    );
  }

  paymentsExpired(payments: PaymentEntity[]) {
    return payments
      .map((p) =>
        p.account.type === AccountType.SINGLE
          ? this.singlePaymentExpired(p)
          : this.regularPaymentExpired(p)
      )
      .join('\n\n');
  }

  private singlePaymentExpired(payment: PaymentEntity) {
    const { uuid } = payment.account.client;
    return `Клиент ${uuid}  не оплатил(а) разовый платеж ${payment.cost} рублей. 
    Свяжитесь с клиентом для урегулирования ситуации.\n`;
  }

  private regularPaymentExpired(payment: PaymentEntity) {
    const { uuid } = payment.account.client;
    return `Клиент ${uuid} не оплатил(а) регулярный платеж. 
    Свяжитесь с клиентом для урегулирования ситуации.\n`;
  }

  paymentDone(name: string, client: ClientInfoEntity, cost: number) {
    return `${client.uuid} произвел платеж согласно счету ${name}, на сумму: ${cost} р.`;
  }

  error(error: CustomInternalServerException | Error) {
    return (
      `Произошла непредвиденная ошибка. \n` +
      `Передайте следующий код тех. поддержке: ${error instanceof CustomInternalServerException ? error.getErrorCode() : error.message}`
    );
  }
}
