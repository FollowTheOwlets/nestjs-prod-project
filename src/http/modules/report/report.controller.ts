import { Body, Controller, HttpCode, HttpStatus, Post, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiCommonResponses } from '~src/http/decorators/api-response.decorator';
import { CreateReportRqDto } from '~src/http/modules/report/dto/create-report-rq';
import { ReportService } from '~src/http/modules/report/report.service';
import express from 'express';

@ApiTags('Отчеты')
@ApiCommonResponses()
@Controller('report')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Post()
  @ApiOperation({ summary: 'Получить отчет' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Генерация отчета'
  })
  @HttpCode(HttpStatus.OK)
  async create(@Body() dto: CreateReportRqDto, @Res() res: express.Response): Promise<void> {
    const report = await this.reportService.createReport(dto);

    if (!report) {
      res.sendStatus(HttpStatus.NO_CONTENT);
    } else {
      res.setHeader(
        'Content-Disposition',
        `attachment; filename=${dto.data.retailPoint}-${dto.data.loyaltyProgram}.pdf`
      );
      res.setHeader('Content-Type', 'application/pdf');
      res.send(Buffer.from(report));
    }
  }
}
