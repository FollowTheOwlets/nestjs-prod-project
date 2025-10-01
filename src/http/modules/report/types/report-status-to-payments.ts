import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { ReportPayment } from '~src/http/modules/report/types/report-payment';

export type ReportStatusToPayments = {
  [K in PaymentStatus]?: ReportPayment[];
};
