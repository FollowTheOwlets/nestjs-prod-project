import { ClientsHttpService } from '../services/clients-http.service';
import { CreateClientFlRqDto } from '../dto/create-client-fl-rq.dto';

import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags
} from '@nestjs/swagger';
import { ApiCommonResponses } from '~src/http/decorators/api-response.decorator';
import { CreateClientRsDto } from '~src/http/modules/clients/dto/create-client-rs.dto';
import { SearchClientRsDto } from '~src/http/modules/clients/dto/search-client-rs.dto';
import { SearchClientRqDto } from '~src/http/modules/clients/dto/search-client-rq.dto';
import { Maybe } from '~src/common/types/maybe';
import { examples } from '~src/common/fake-data/data/data';
import { ClientContextRsDto } from '~src/http/modules/clients/dto/client-context-rs.dto';
import { CreateClientUlRqDto } from '~src/http/modules/clients/dto/create-client-ul-rq.dto';
import { CreateClientIpRqDto } from '~src/http/modules/clients/dto/create-client-ip-rq.dto';

@ApiTags('Клиенты')
@ApiCommonResponses()
@Controller('clients')
export class ClientsHttpController {
  constructor(private readonly usersService: ClientsHttpService) {}

  @Post()
  @ApiOperation({ summary: 'Создать нового ФЛ клиента' })
  @ApiCreatedResponse({
    description: 'Клиент успешно создан',
    type: CreateClientRsDto
  })
  @HttpCode(HttpStatus.CREATED)
  @ApiBody({ type: CreateClientFlRqDto })
  async createFL(@Body() createUserDto: CreateClientFlRqDto): Promise<Maybe<CreateClientRsDto>> {
    return await this.usersService.createFL(createUserDto);
  }

  @Post('/ul')
  @ApiOperation({ summary: 'Создать нового ЮЛ клиента' })
  @ApiCreatedResponse({
    description: 'Клиент успешно создан',
    type: CreateClientRsDto
  })
  @HttpCode(HttpStatus.CREATED)
  @ApiBody({ type: CreateClientUlRqDto })
  async createUL(@Body() createUserDto: CreateClientUlRqDto): Promise<Maybe<CreateClientRsDto>> {
    return await this.usersService.createUL(createUserDto);
  }

  @Post('/ip')
  @ApiOperation({ summary: 'Создать нового ИП клиента' })
  @ApiCreatedResponse({
    description: 'Клиент успешно создан',
    type: CreateClientRsDto
  })
  @HttpCode(HttpStatus.CREATED)
  @ApiBody({ type: CreateClientIpRqDto })
  async createIP(@Body() createUserDto: CreateClientIpRqDto): Promise<Maybe<CreateClientRsDto>> {
    return await this.usersService.createIP(createUserDto);
  }

  @Get('/context/:phone')
  @ApiOperation({ summary: 'Получить контекст пользователя' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Контекст клиента (по всем точкам)',
    type: () => ClientContextRsDto
  })
  @ApiParam({
    name: 'phone',
    example: examples.PHONE_EXAMPLE
  })
  @HttpCode(HttpStatus.OK)
  async context(@Param('phone') phone: string): Promise<ClientContextRsDto> {
    return await this.usersService.getClientContext(phone);
  }

  /**
   * @deprecated
   */
  @Post('batch')
  @ApiOperation({ summary: 'DEPRECATED Поиск клиентов ТОЛЬКО FL с пагинацией и фильтрацией' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Список клиентов, соответствующих критериям поиска',
    type: SearchClientRsDto,
    isArray: true
  })
  @HttpCode(HttpStatus.OK)
  @ApiBadRequestResponse({ description: 'Неверные параметры поиска' })
  @ApiBody({ type: SearchClientRqDto })
  async search(@Body() searchDto: SearchClientRqDto): Promise<SearchClientRsDto> {
    return await this.usersService.search(searchDto);
  }
}
