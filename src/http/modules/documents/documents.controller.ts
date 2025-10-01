import { Controller, Get, HttpStatus, Param, ParseIntPipe, Res } from '@nestjs/common';
import { DocumentsService } from '~src/http/modules/documents/documents.service';
import express from 'express';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { examples } from '~src/common/fake-data/data/data';

@ApiTags('Документы')
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get('/offers/:phone/:retailPoint/:loyaltyProgram/:salt')
  @ApiOperation({ summary: 'Ручка для редиректа на оферты в Minio' })
  @ApiResponse({
    status: HttpStatus.TEMPORARY_REDIRECT
  })
  @ApiParam({
    name: 'phone',
    example: examples.PHONE_EXAMPLE
  })
  @ApiParam({
    name: 'retailPoint',
    example: examples.RETAIL_POINT
  })
  @ApiParam({
    name: 'loyaltyProgram',
    example: examples.LOYALTY_PROGRAM
  })
  async redirectToLastOffer(
    @Param('phone') phone: string,
    @Param('retailPoint') retailPoint: string,
    @Param('loyaltyProgram') loyaltyProgram: string,
    @Res() res: express.Response
  ) {
    const link: string = await this.documentsService.getActualOffer(
      phone,
      retailPoint,
      loyaltyProgram
    );
    res.status(HttpStatus.TEMPORARY_REDIRECT).redirect(link);
  }

  @Get('/acts/:id/:salt')
  @ApiOperation({ summary: 'Ручка для редиректа на акты в Minio' })
  @ApiResponse({
    status: HttpStatus.TEMPORARY_REDIRECT
  })
  async redirectToAct(@Param('id', ParseIntPipe) id: number, @Res() res: express.Response) {
    const link: string = await this.documentsService.getAct(id);
    res.status(HttpStatus.TEMPORARY_REDIRECT).redirect(link);
  }
}
