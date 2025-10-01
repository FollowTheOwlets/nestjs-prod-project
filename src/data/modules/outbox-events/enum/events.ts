export enum EVENTS {
  /**
   * cashier Кассир
   */
  CASHIER_PAYMENT_DONE = 'cashier.payment.done',
  CASHIER_PAYMENT_EXPIRE = 'cashier.payment.expire',
  CASHIER_ACT_AUTO_CLOSE = 'cashier.act.auto-close',
  CASHIER_ACT_CLOSE = 'cashier.act.close',
  CASHIER_OFFER_FROM_CLIENT = 'cashier.offer.from-client',
  CASHIER_EXCEPTION = 'cashier.exception',

  /**
   * clients Клиент
   */
  CLIENT_ACCOUNT_NEW = 'client.account.new',
  CLIENT_PAYMENT_GIVEN = 'client.payment.given',
  CLIENT_PAYMENT_EXPIRE = 'client.payment.expire',
  CLIENT_ACT_NEW = 'client.act.new',
  CLIENT_ACCOUNT_PATCH = 'client.account.patch',
  CLIENT_OFFER_CLOSE = 'client.offer.close',
  CLIENT_EXCEPTION = 'client.exception',

  /**
   * Системные
   */
  SYSTEM_GENERATE_OFFER = 'system.gen.offer'
}
