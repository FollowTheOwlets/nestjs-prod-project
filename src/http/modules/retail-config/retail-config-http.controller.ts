import { Body, Controller, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { RetailConfigHttpService } from '~src/http/modules/retail-config/retail-config-http.service';
import { ApiBody, ApiCreatedResponse, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RegisterPointRqDto } from '~src/http/modules/retail-config/dto/register-point-rq.dto';
import { ApiCommonResponses } from '~src/http/decorators/api-response.decorator';

@ApiTags('Конфигурация Точек')
@ApiCommonResponses()
@Controller('retail-config')
export class RetailConfigHttpController {
  constructor(private readonly retailConfigService: RetailConfigHttpService) {}

  @Post()
  @ApiOperation({ summary: 'Зарегистрировать новую точку' })
  @ApiCreatedResponse({
    description: 'Точка успешно зарегистрирована'
  })
  @HttpCode(HttpStatus.CREATED)
  @ApiBody({ type: RegisterPointRqDto })
  async create(@Body() dto: RegisterPointRqDto) {
    await this.retailConfigService.register(dto);
  }

  @Patch()
  @ApiOperation({ summary: 'Обновить точку' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Точка успешно обновлена'
  })
  @HttpCode(HttpStatus.OK)
  @ApiBody({ type: RegisterPointRqDto })
  async patch(@Body() dto: RegisterPointRqDto) {
    await this.retailConfigService.update(dto);
  }
}
