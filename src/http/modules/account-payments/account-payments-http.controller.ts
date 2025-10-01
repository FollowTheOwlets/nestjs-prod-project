import { Body, Controller, Delete, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiCommonResponses } from '~src/http/decorators/api-response.decorator';
import { AccountPaymentsHttpService } from '~src/http/modules/account-payments/account-payments-http.service';
import { CreateSingleAccountRqDto } from '~src/http/modules/account-payments/dto/create-single-account-rq.dto';
import { CreateAccountRsDto } from '~src/http/modules/account-payments/dto/create-account-rs.dto';
import { CreateRegularAccountRqDto } from '~src/http/modules/account-payments/dto/create-regular-account-rq.dto';
import { PatchAccountRqDto } from '~src/http/modules/account-payments/dto/patch-account-rq.dto';
import { DeleteAccountRqDto } from '~src/http/modules/account-payments/dto/delete-account-rq.dto';

@ApiTags('Счета и платежи')
@ApiCommonResponses()
@Controller('account-payments')
export class AccountPaymentsHttpController {
  constructor(private readonly accountPaymentsService: AccountPaymentsHttpService) {}

  @Post('/single')
  @ApiOperation({ summary: 'Создать одинарный платежный счет и платежи' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Одинарный платежный счет успешно создан',
    type: () => CreateAccountRsDto
  })
  @HttpCode(HttpStatus.CREATED)
  createSingle(@Body() dto: CreateSingleAccountRqDto): Promise<CreateAccountRsDto> {
    return this.accountPaymentsService.createAccountAndSinglePayment(dto);
  }

  @Post('/regular')
  @ApiOperation({ summary: 'Создать регулярный платежный счет и платежи' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Регулярный платежный счет успешно создан',
    type: CreateAccountRsDto
  })
  @HttpCode(HttpStatus.CREATED)
  createRegular(@Body() dto: CreateRegularAccountRqDto): Promise<CreateAccountRsDto> {
    return this.accountPaymentsService.createAccountAndRegularPayments(dto);
  }

  @Patch()
  @ApiOperation({ summary: 'Обновить регулярный платежный счет и платежи' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Регулярный платежный счет успешно изменен'
  })
  @HttpCode(HttpStatus.OK)
  async patch(@Body() dto: PatchAccountRqDto) {
    await this.accountPaymentsService.patchAccount(dto);
  }

  @Delete()
  @ApiOperation({ summary: 'Отменить регулярный платежный счет и платежи' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Регулярный платежный счет успешно отменен'
  })
  @HttpCode(HttpStatus.OK)
  async canceled(@Body() dto: DeleteAccountRqDto) {
    await this.accountPaymentsService.cancelRegularAccount(dto);
  }
}
