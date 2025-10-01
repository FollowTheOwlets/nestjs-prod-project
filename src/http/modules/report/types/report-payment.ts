export class ReportPayment {
  id: number;
  plannedDate: Date;
  cost: number;
  paymentAt?: Date | undefined;
  paymentNumber: number;
  createdAt: Date;
  clientFullName: string;
  act_link: string | undefined;
}
