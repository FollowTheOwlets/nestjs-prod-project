import { Injectable } from '@nestjs/common';
import { PDFDocument, PDFFont, PDFPage } from 'pdf-lib';
import * as fontkit from '@pdf-lib/fontkit';
import * as fs from 'node:fs';
import { join } from 'path';
import { ActEntity } from '~src/data/modules/act/entities/act.entity';
import { TableBuilder } from '~src/logic/modules/pdf/builders/table.builder';
import {
  ClientInfoEntity,
  ClientInfoType
} from '~src/data/modules/client-info/entities/client-info.entity';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { ReportStatusToPayments } from '~src/http/modules/report/types/report-status-to-payments';
import { paymentStatusToTextMap } from '~src/logic/modules/pdf/maps/payment-status-to-text.map';
import { DocTemplateDataService } from '~src/data/modules/doc-template/doc-template-data.service';
import { DocxToPdfConverter } from '~src/logic/modules/pdf/converter/docx-to-pdf.converter';
import { DoxReplacer } from '~src/logic/modules/pdf/replacer/dox.replacer';
import { DateUtils } from '~src/utils/date.utils';
import { OfferIndexEntity } from '~src/data/modules/offer-index/entities/offer-index.entity';
import { moneyToWords } from '~src/utils/funcs/money-to-words';
import { ClientFlInfoEntity } from '~src/data/modules/client-info/entities/client-fl-info.entity';
import { ClientIpInfoEntity } from '~src/data/modules/client-info/entities/client-ip-info.entity';
import { ClientUlInfoEntity } from '~src/data/modules/client-info/entities/client-ul-info.entity';

/**
 * Демо версия сервиса
 * В будущем надо вынести описание страниц в конфиг, или спрятать всю императивщину тут максимально
 */

@Injectable()
export class PdfService {
  private readonly ROBOTO_REGULAR = join(
    __dirname,
    '../../../../src/logic/modules/pdf/fonts/Roboto.ttf'
  );

  constructor(
    private readonly docTemplateService: DocTemplateDataService,
    private readonly converter: DocxToPdfConverter,
    private readonly replacer: DoxReplacer
  ) {}

  @Trace('PdfService.generateOfferForFL')
  async generateOfferForFL(
    client: ClientInfoEntity,
    fl: ClientFlInfoEntity,
    _uniqueOfferCode: string
  ): Promise<Buffer<ArrayBufferLike>> {
    return await this.generateOfferUniversal(
      ClientInfoType.FL,
      fl.retailPoint,
      fl.loyaltyProgram,
      client.createdAt,
      // строкой
      `${fl.lastName} ${fl.firstName} ${fl.middleName}, ` +
        `${DateUtils.formatDateDot(new Date(fl.birthdayDate))}, ` +
        `Паспорт ${fl.passportSeries} №${fl.passportNumber} выдан ${DateUtils.formatDateDot(new Date(fl.issueDate))}, ${fl.issuedBy}, ` +
        `${fl.phone}`,
      // списком
      `${fl.lastName} ${fl.firstName} ${fl.middleName}\n` +
        `${DateUtils.formatDateDot(new Date(fl.birthdayDate))}\n` +
        `Паспорт ${fl.passportSeries} №${fl.passportNumber} выдан ${DateUtils.formatDateDot(new Date(fl.issueDate))}, ${fl.issuedBy}\n` +
        `${fl.phone}`
    );
  }

  @Trace('PdfService.generateOfferForUL')
  async generateOfferForUL(
    client: ClientInfoEntity,
    ul: ClientUlInfoEntity,
    _uniqueOfferCode: string
  ): Promise<Buffer<ArrayBufferLike>> {
    return await this.generateOfferUniversal(
      ClientInfoType.IP,
      ul.retailPoint,
      ul.loyaltyProgram,
      client.createdAt,
      `inn TEST ul ${ul.inn}`,
      `inn TEST ul ${ul.inn}`
    );
  }

  @Trace('PdfService.generateOfferForIP')
  async generateOfferForIP(
    client: ClientInfoEntity,
    ip: ClientIpInfoEntity,
    _uniqueOfferCode: string
  ): Promise<Buffer<ArrayBufferLike>> {
    return await this.generateOfferUniversal(
      ClientInfoType.IP,
      ip.retailPoint,
      ip.loyaltyProgram,
      client.createdAt,
      `inn TEST ip ${ip.inn}`,
      `inn TEST ip ${ip.inn}`
    );
  }

  @Trace('PdfService.generateOfferUniversal')
  private async generateOfferUniversal(
    type: ClientInfoType,
    retailPoint: string,
    loyaltyProgram: string,
    createdAt: Date,
    clientInfo: string,
    customerInfo: string
  ) {
    const bytes = this.docTemplateService.getOfferTemplateByRetailPointAndLoyaltyProgram(
      retailPoint,
      loyaltyProgram,
      type
    );

    return await this.converter.convert(
      this.replacer.fillTemplate(bytes, {
        offerDate: DateUtils.formatDateRu(createdAt),
        clientInfo,
        customerInfo
      })
    );
  }

  /**
   * Рисует текст на странице, используя указанный шрифт.
   * Обратите внимание: pdf-lib считает (0,0) в левом-нижнем углу,
   * поэтому мы вычисляем y как page.getHeight() - y, чтобы позиционировать текст «сверху».
   */
  @Trace('PdfService.print')
  private print(page: PDFPage, font: PDFFont, x: number, yFromTop: number, text: string) {
    page.drawText(text, {
      x,
      y: page.getHeight() - yFromTop,
      size: 12,
      font,
      maxWidth: page.getWidth() - 16
    });
  }

  @Trace('PdfService.generateActByPaymentsFL')
  async generateActByPaymentsFL(
    act: ActEntity,
    client: ClientFlInfoEntity,
    offer: OfferIndexEntity
  ): Promise<Uint8Array> {
    return await this.generateActByPaymentsUniversal(act, offer, ClientInfoType.FL, client, {
      customerInfo:
        `${client.lastName} ${client.firstName} ${client.middleName}, ` +
        `${DateUtils.formatDateDot(new Date(client.birthdayDate))}, ` +
        `Паспорт ${client.passportSeries} №${client.passportNumber} выдан ${DateUtils.formatDateDot(new Date(client.issueDate))}, ${client.issuedBy}, ` +
        `${client.phone}`,
      clientFIO: `${client.lastName} ${client.firstName} ${client.middleName}`
    });
  }

  @Trace('PdfService.generateActByPaymentsIP')
  async generateActByPaymentsIP(
    act: ActEntity,
    client: ClientIpInfoEntity,
    offer: OfferIndexEntity
  ): Promise<Uint8Array> {
    return await this.generateActByPaymentsUniversal(act, offer, ClientInfoType.IP, client, {
      customerInfo: `inn TEST ip ${client.inn}`,
      clientFIO: `inn TEST ip ${client.inn}`
    });
  }

  @Trace('PdfService.generateActByPaymentsUL')
  async generateActByPaymentsUL(
    act: ActEntity,
    client: ClientUlInfoEntity,
    offer: OfferIndexEntity
  ): Promise<Uint8Array> {
    return await this.generateActByPaymentsUniversal(act, offer, ClientInfoType.IP, client, {
      customerInfo: `inn TEST ul ${client.inn}`,
      clientFIO: `inn TEST ul ${client.inn}`
    });
  }

  @Trace('PdfService.generateActByPaymentsUniversal')
  async generateActByPaymentsUniversal(
    act: ActEntity,
    offer: OfferIndexEntity,
    type: ClientInfoType,
    client: {
      retailPoint: string;
      loyaltyProgram: string;
    },
    data: object
  ): Promise<Uint8Array> {
    const bytes = this.docTemplateService.getActTemplateByRetailPointAndLoyaltyProgram(
      client.retailPoint,
      client.loyaltyProgram,
      type
    );

    const accSum = act.payments.reduce((acc, el) => acc + el.cost, 0);

    return await this.converter.convert(
      this.replacer.fillTemplate(bytes, {
        ...data,
        actNumber: act.id,
        actDate: DateUtils.formatDateDot(act.createdAt),
        offerCode: offer.numberCode,
        offerDate: DateUtils.formatDateDot(offer.createdAt),
        accSumText: moneyToWords(accSum),
        accSum: accSum.toFixed(2),
        payments: act.payments.map((p, i) => ({
          num: i + 1,
          paymentName: p.account.name,
          paymentCount: 1,
          paymentPrice: p.cost.toFixed(2),
          paymentSum: p.cost.toFixed(2)
        }))
      })
    );
  }

  @Trace('PdfService.createReport')
  async createReport(
    loyaltyProgram: string,
    retailPoint: string,
    from: Date,
    to: Date,
    reportStatusToPayments: ReportStatusToPayments
  ): Promise<Uint8Array> {
    // 1. Загрузка шаблона
    const existingPdfBytes =
      this.docTemplateService.getReportTemplateByRetailPointAndLoyaltyProgram(
        retailPoint,
        loyaltyProgram
      );

    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    pdfDoc.registerFontkit(fontkit);
    const fontBytes = fs.readFileSync(this.ROBOTO_REGULAR);
    const font = await pdfDoc.embedFont(fontBytes);

    // 2. Настройки таблицы
    const headers = ['#', 'Дата', 'Сумма', 'Дата оплаты', 'Клиент'];
    const columnWidths = [50, 100, 80, 100, 150];
    const margin = 40;
    const rowHeight = 20;

    // 3. Напечатаем шапку отчёта (над таблицами)
    let cursorY = 20;
    const page0 = pdfDoc.getPages()[0];
    this.print(page0, font, margin, cursorY, `Программа: ${loyaltyProgram}`);
    cursorY += 20;
    this.print(page0, font, margin, cursorY, `Точка: ${retailPoint}`);
    cursorY += 20;
    this.print(
      page0,
      font,
      margin,
      cursorY,
      `Период: ${from.toISOString().split('T')[0]} — ${to.toISOString().split('T')[0]}`
    );
    cursorY += 30;

    // 4. Создаём один TableBuilder и даём ему начальную страницу и Y-координату
    let currentPage = page0;
    const table = new TableBuilder(pdfDoc, {
      page: currentPage,
      font,
      headers,
      columnWidths,
      margin,
      startY: pdfDoc.getPages()[0].getHeight() - cursorY,
      rowHeight
    });

    // 5. Для каждой секции статуса просто добавляем заголовок секции и строки
    for (const status of Object.keys(reportStatusToPayments)) {
      const payments = reportStatusToPayments[status];
      if (!payments?.length) continue;

      // Если следующий блок заголовка уже не влезает — рисуем его на новой странице
      if (table.getAvailableHeight() < rowHeight * (payments.length + 1) + 40) {
        currentPage = pdfDoc.addPage();
        table.resetPage(currentPage);
      }

      // Рисуем заголовок секции
      table.drawSectionHeader(`Статус: ${paymentStatusToTextMap[status]}`);
      // И сразу рисуем шапку таблицы (TableBuilder знает, что это header)
      // — это уже делает сам TableBuilder в конструкторе или после resetPage

      // Подготовка строк
      const rows = payments.map((p, idx) => [
        idx + 1,
        p.plannedDate.toISOString().split('T')[0],
        p.cost.toString(),
        p.paymentAt ? p.paymentAt.toISOString().split('T')[0] : '',
        p.clientFullName ?? ''
      ]);

      table.addRows(rows);
    }

    // 6. Сохраняем PDF
    return await pdfDoc.save();
  }

  @Trace('PdfService.generateActByPayments')
  generateActByPayments(entity: ActEntity, client: ClientInfoEntity, offer: OfferIndexEntity) {
    switch (client.clientType) {
      case ClientInfoType.FL:
        return this.generateActByPaymentsFL(entity, client.flInfo!, offer);
      case ClientInfoType.IP:
        return this.generateActByPaymentsIP(entity, client.ipInfo!, offer);
      case ClientInfoType.UL:
        return this.generateActByPaymentsUL(entity, client.ulInfo!, offer);
    }
  }

  @Trace('PdfService.generateOffer')
  generateOffer(client: ClientInfoEntity, numberCode: string) {
    switch (client.clientType) {
      case ClientInfoType.FL:
        return this.generateOfferForFL(client, client.flInfo!, numberCode);
      case ClientInfoType.IP:
        return this.generateOfferForIP(client, client.ipInfo!, numberCode);
      case ClientInfoType.UL:
        return this.generateOfferForUL(client, client.ulInfo!, numberCode);
    }
  }
}
