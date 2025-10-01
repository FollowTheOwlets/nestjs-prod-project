import { PDFDocument, PDFFont, PDFPage, rgb } from 'pdf-lib';

interface TableOptions {
  page: PDFPage;
  font: PDFFont;
  headers: string[];
  columnWidths: number[];
  margin?: number;
  startY?: number;
  rowHeight?: number;
  headerFontSize?: number;
  rowFontSize?: number;
  headerBackgroundColor?: { r: number; g: number; b: number };
  lineColor?: { r: number; g: number; b: number };
}

export class TableBuilder {
  private pdfDoc: PDFDocument;
  private page: PDFPage;
  private font: PDFFont;
  private headers: string[];
  private columnWidths: number[];
  private margin: number;
  private startY: number;
  private rowHeight: number;
  private headerFontSize: number;
  private rowFontSize: number;
  private headerBg: { r: number; g: number; b: number };
  private lineColor: { r: number; g: number; b: number };
  private currentY: number;

  constructor(pdfDoc: PDFDocument, options: TableOptions) {
    this.pdfDoc = pdfDoc;
    this.page = options.page;
    this.font = options.font;
    this.headers = options.headers;
    this.columnWidths = options.columnWidths;
    this.margin = options.margin ?? 50;
    this.startY = options.startY ?? 700;
    this.rowHeight = options.rowHeight ?? 20;
    this.headerFontSize = options.headerFontSize ?? 12;
    this.rowFontSize = options.rowFontSize ?? 10;
    this.headerBg = options.headerBackgroundColor ?? { r: 0.9, g: 0.9, b: 0.9 };
    this.lineColor = options.lineColor ?? { r: 0.5, g: 0.5, b: 0.5 };
    this.currentY = this.startY;

    this.drawHeader();
    this.currentY -= this.rowHeight + 10;
  }

  private drawHeader() {
    let x = this.margin;
    const totalWidth = this.columnWidths.reduce((a, b) => a + b, 0);
    // Background for header
    this.page.drawRectangle({
      x: this.margin - 2,
      y: this.currentY - 4,
      width: totalWidth + 4,
      height: this.rowHeight + 6,
      color: rgb(this.headerBg.r, this.headerBg.g, this.headerBg.b)
    });
    // Header Text
    this.headers.forEach((text, idx) => {
      this.page.drawText(text, {
        x: x + 2,
        y: this.currentY,
        size: this.headerFontSize,
        font: this.font,
        color: rgb(0, 0, 0)
      });
      x += this.columnWidths[idx];
    });
    // Bottom line under header
    this.page.drawLine({
      start: { x: this.margin - 2, y: this.currentY - 2 },
      end: { x: this.margin - 2 + totalWidth + 4, y: this.currentY - 2 },
      thickness: 0.5,
      color: rgb(this.lineColor.r, this.lineColor.g, this.lineColor.b)
    });
  }

  private checkNewPage() {
    if (this.currentY < this.margin + this.rowHeight) {
      this.page = this.pdfDoc.addPage();
      this.currentY = this.startY;
      this.drawHeader();
      this.currentY -= this.rowHeight + 10;
    }
  }

  /** Adds one row to the table */
  addRow(cells: (string | number)[]) {
    this.checkNewPage();
    let x = this.margin;
    // Row text
    cells.forEach((cell, idx) => {
      this.page.drawText(String(cell), {
        x: x + 2,
        y: this.currentY,
        size: this.rowFontSize,
        font: this.font,
        color: rgb(0.2, 0.2, 0.2)
      });
      x += this.columnWidths[idx];
    });
    // Line under row
    const totalWidth = this.columnWidths.reduce((a, b) => a + b, 0);
    this.page.drawLine({
      start: { x: this.margin - 2, y: this.currentY - 2 },
      end: { x: this.margin - 2 + totalWidth + 4, y: this.currentY - 2 },
      thickness: 0.5,
      color: rgb(this.lineColor.r, this.lineColor.g, this.lineColor.b)
    });
    this.currentY -= this.rowHeight + 5;
  }

  /** Fills the table with multiple rows */
  addRows(rows: (string | number)[][]) {
    for (const row of rows) {
      this.addRow(row);
    }
  }

  /** Returns the current page */
  getPage(): PDFPage {
    return this.page;
  }

  /** Draws a section header (e.g., a status label) */
  drawSectionHeader(text: string) {
    this.checkNewPage();
    this.page.drawText(text, {
      x: this.margin,
      y: this.currentY,
      size: this.headerFontSize,
      font: this.font,
      color: rgb(0, 0, 0)
    });
    this.currentY -= this.rowHeight;
  }

  /** Returns remaining vertical space before bottom margin */
  getAvailableHeight(): number {
    return this.currentY - this.margin;
  }

  /** Resets the builder to a new page and redraws header */
  resetPage(newPage: PDFPage) {
    this.page = newPage;
    this.currentY = this.startY;
    this.drawHeader();
    this.currentY -= this.rowHeight + 10;
  }
}
