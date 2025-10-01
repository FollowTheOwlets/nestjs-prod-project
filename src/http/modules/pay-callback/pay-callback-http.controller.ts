import { Controller, Get, HttpCode, HttpStatus, ParseIntPipe, Query } from '@nestjs/common';
import { ApiCommonResponses } from '~src/http/decorators/api-response.decorator';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PayCallbackRsDto } from '~src/http/modules/pay-callback/dto/pay-callback-rs.dto';
import { PayCallbackHttpService } from '~src/http/modules/pay-callback/pay-callback-http.service';

@ApiTags('Колбэк оплаты')
@Controller('pay-callback')
@ApiCommonResponses()
export class PayCallbackHttpController {
  constructor(private readonly payCallbackService: PayCallbackHttpService) {}

  @Get()
  @ApiOperation({ summary: 'Коллбэк для вызова, после выполненной оплаты' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Сущность выполненной оплаты',
    type: PayCallbackRsDto
  })
  @HttpCode(HttpStatus.OK)
  search(@Query('paymentId', ParseIntPipe) paymentId: number): Promise<PayCallbackRsDto> {
    return this.payCallbackService.payCallback(paymentId);
  }
}
