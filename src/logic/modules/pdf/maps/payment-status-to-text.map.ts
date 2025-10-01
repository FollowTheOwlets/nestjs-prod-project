import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';

export const paymentStatusToTextMap: Record<PaymentStatus, string> = {
  [PaymentStatus.CREATE]: 'Создано',
  [PaymentStatus.GIVE]: 'Запланировано',
  [PaymentStatus.DONE]: 'Оплачено',
  [PaymentStatus.EXPIRE]: 'Просрочено',
  [PaymentStatus.CANCEL]: 'Отменено'
};
