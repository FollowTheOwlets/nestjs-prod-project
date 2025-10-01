import { Injectable } from '@nestjs/common';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { ReportPayment } from '~src/http/modules/report/types/report-payment';
import { ReportStatusToPayments } from '~src/http/modules/report/types/report-status-to-payments';
import { CashierInfoToPayments } from '~src/data/modules/payment/types/cashier-info-to-payments';
import { LinksService } from '~src/logic/modules/links/links.service';

@Injectable()
export class PaymentsConverter {
  constructor(private readonly linksService: LinksService) {}

  public convertPaymentsGroupToPaymentsGroupData(
    info: CashierInfoToPayments
  ): ReportStatusToPayments {
    const obj: ReportStatusToPayments = {};

    Object.keys(info.paymentsGroup).forEach((key) => {
      obj[key] = this.convertEntitiesToDataArray(info.paymentsGroup[key]);
    });

    return obj;
  }

  private convertEntitiesToDataArray(entities: PaymentEntity[]): ReportPayment[] {
    return entities.map((e) => this.convertEntityToData(e));
  }

  private convertEntityToData(entity: PaymentEntity): ReportPayment {
    const { uuid } = entity.account.client!;

    return {
      id: entity.id,
      plannedDate: entity.plannedDate,
      cost: entity.cost,
      paymentAt: entity.paymentAt,
      paymentNumber: entity.paymentNumber,
      clientFullName: `${uuid}`,
      createdAt: entity.createdAt,
      act_link: entity.act ? this.linksService.getActStaticLink(entity.id) : undefined
    };
  }
}
