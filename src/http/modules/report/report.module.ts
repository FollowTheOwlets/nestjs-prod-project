import { Module } from '@nestjs/common';
import { ReportService } from './report.service';
import { ReportController } from './report.controller';
import { PaymentDataModule } from '~src/data/modules/payment/payment-data.module';
import { PaymentsConverter } from '~src/http/modules/report/converter/payments.converter';
import { PdfModule } from '~src/logic/modules/pdf/pdf.module';

@Module({
  imports: [PaymentDataModule, PdfModule],
  providers: [ReportService, PaymentsConverter],
  controllers: [ReportController]
})
export class ReportModule {}
