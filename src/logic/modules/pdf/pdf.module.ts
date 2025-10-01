import { Module } from '@nestjs/common';
import { PdfService } from './pdf.service';
import { DocTemplateDataModule } from '~src/data/modules/doc-template/doc-template-data.module';
import { DoxReplacer } from '~src/logic/modules/pdf/replacer/dox.replacer';
import { DocxToPdfConverter } from '~src/logic/modules/pdf/converter/docx-to-pdf.converter';
import { ExternalHttpClientModule } from '~src/http/external-client/external-http-client.module';

@Module({
  imports: [DocTemplateDataModule, ExternalHttpClientModule],
  providers: [PdfService, DoxReplacer, DocxToPdfConverter],
  exports: [PdfService]
})
export class PdfModule {}
