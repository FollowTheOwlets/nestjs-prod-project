import { Injectable } from '@nestjs/common';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { PaymentDataService } from '~src/data/modules/payment/payment-data.service';
import { CreateReportRqDto } from '~src/http/modules/report/dto/create-report-rq';
import { PdfService } from '~src/logic/modules/pdf/pdf.service';
import { PaymentsConverter } from '~src/http/modules/report/converter/payments.converter';

@Injectable()
export class ReportService {
  constructor(
    private readonly paymentDataService: PaymentDataService,
    private readonly paymentsConverter: PaymentsConverter,
    private readonly pdfService: PdfService
  ) {}

  @Trace('AccountPaymentsHttpService.createReport')
  async createReport(dto: CreateReportRqDto): Promise<Uint8Array | null> {
    const result =
      await this.paymentDataService.findAllByStatusClientRetailPointAndClientLoyaltyProgramAndPlannedDateBetween(
        dto.data.statuses,
        dto.data.loyaltyProgram,
        dto.data.retailPoint,
        dto.data.from,
        dto.data.to,
        dto.data.phone
      );

    if (!result) {
      return null;
    }

    return this.pdfService.createReport(
      dto.data.loyaltyProgram,
      dto.data.retailPoint,
      dto.data.from,
      dto.data.to,
      this.paymentsConverter.convertPaymentsGroupToPaymentsGroupData(result)
    );
  }
}
