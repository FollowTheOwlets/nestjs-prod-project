import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiCommonResponses } from '~src/http/decorators/api-response.decorator';
import { ActHttpService } from '~src/http/modules/act/act-http.service';
import { ActRsArrayDto, ActRsDto } from '~src/http/modules/act/dto/act-rs.dto';
import { SignActRqDto } from '~src/http/modules/act/dto/sign-act-rq.dto';
import { CreateActFromDatesDto } from '~src/http/modules/act/dto/create-act-from-dates-rq.dto';
import express from 'express';
import { SearchActsRqDto } from '~src/http/modules/act/dto/search-acts-rq.dto';

@ApiTags('Акты')
@ApiCommonResponses()
@Controller('act')
export class ActHttpController {
  constructor(private readonly actHttpService: ActHttpService) {}

  @Post('/dates')
  @ApiOperation({ summary: 'Создать акт выполненных работ за определенное время' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Акт успешно создан',
    type: () => ActRsDto
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Не найдено ни одного платежа'
  })
  async createFromDates(
    @Body() dto: CreateActFromDatesDto,
    @Res() res: express.Response
  ): Promise<void> {
    const act = await this.actHttpService.createFromDates(dto);

    if (!act) {
      res.sendStatus(HttpStatus.NO_CONTENT);
    } else {
      res.status(HttpStatus.OK).send(act);
    }
  }

  @Patch()
  @ApiOperation({ summary: 'Подписывать или отклонить акт выполненных работ' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Состояние акта успешно изменено',
    type: () => ActRsDto
  })
  sign(@Body() dto: SignActRqDto): Promise<ActRsDto> {
    return this.actHttpService.signAct(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все существующие акты' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Акты',
    type: () => ActRsArrayDto
  })
  get(): Promise<ActRsArrayDto> {
    return this.actHttpService.getAll();
  }

  @Post('/batch')
  @ApiOperation({ summary: 'Получить акты по фильтру' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Акты',
    type: () => ActRsArrayDto
  })
  getBy(@Body() dto: SearchActsRqDto): Promise<ActRsArrayDto> {
    return this.actHttpService.getByClientInfo(dto);
  }
}
