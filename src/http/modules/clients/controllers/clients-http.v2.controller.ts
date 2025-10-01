import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags
} from '@nestjs/swagger';
import { ApiCommonResponses } from '~src/http/decorators/api-response.decorator';
import { SearchClientV2RqDto } from '~src/http/modules/clients/dto/search-client-rq.v2.dto';
import { SearchClientV2RsDto } from '~src/http/modules/clients/dto/search-client-v2-rs.dto';
import { ClientsHttpV2Service } from '~src/http/modules/clients/services/clients-http.v2.service';
import { examples } from '~src/common/fake-data/data/data';
import { ClientContextV2RsDto } from '~src/http/modules/clients/dto/client-context-v2-rs.dto';

@ApiTags('Клиенты V2')
@ApiCommonResponses()
@Controller({ path: 'clients', version: '2' })
export class ClientsHttpController_V2 {
  constructor(private readonly usersService: ClientsHttpV2Service) {}

  @Post('batch')
  @ApiOperation({ summary: 'Поиск клиентов с пагинацией и фильтрацией' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Список клиентов, соответствующих критериям поиска',
    type: SearchClientV2RsDto,
    isArray: true
  })
  @HttpCode(HttpStatus.OK)
  @ApiBadRequestResponse({ description: 'Неверные параметры поиска' })
  @ApiBody({ type: SearchClientV2RqDto })
  async search(@Body() searchDto: SearchClientV2RqDto): Promise<SearchClientV2RsDto> {
    return await this.usersService.search(searchDto);
  }

  @Get('/context/:phone')
  @ApiOperation({ summary: 'Получить контекст пользователя' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Контекст клиента (по всем точкам)',
    type: () => ClientContextV2RsDto
  })
  @ApiParam({
    name: 'phone',
    example: examples.PHONE_EXAMPLE
  })
  @HttpCode(HttpStatus.OK)
  async context(@Param('phone') phone: string): Promise<ClientContextV2RsDto> {
    return await this.usersService.getClientContext(phone);
  }
}
