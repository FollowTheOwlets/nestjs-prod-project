import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Post,
  Query
} from '@nestjs/common';
import { OffersHttpService } from './offers-http.service';
import { CreateOfferRqDto } from './dto/create-offer-rq.dto';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags
} from '@nestjs/swagger';
import { ApiCommonResponses } from '~src/http/decorators/api-response.decorator';
import { SearchOffersRsDto } from '~src/http/modules/offers/dto/search-offers-rs.dto';
import { SearchOffersRqDto } from '~src/http/modules/offers/dto/search-offers-rq.dto';
import { AccountDisableType } from '~src/http/modules/offers/types/account-disable-type';

@Controller('offers')
@ApiTags('Договора (Оферты)')
@ApiCommonResponses()
export class OffersHttpController {
  constructor(private readonly offersService: OffersHttpService) {}

  @Post()
  @ApiOperation({ summary: 'Привязать существующую в жизни оферту к клиенту' })
  @ApiCreatedResponse({
    description: 'Договор успешно привязан'
  })
  @HttpCode(HttpStatus.CREATED)
  @ApiBody({ type: CreateOfferRqDto })
  create(@Body() createOfferDto: CreateOfferRqDto) {
    return this.offersService.create(createOfferDto);
  }

  @Post('/batch')
  @ApiOperation({ summary: 'Получить существующие оферты на клиента' })
  @ApiResponse({
    status: HttpStatus.OK,
    type: () => SearchOffersRsDto,
    description: 'Краткое описание существующих оферт'
  })
  @HttpCode(HttpStatus.OK)
  @ApiBody({ type: SearchOffersRqDto })
  findAllByUser(@Body() dto: SearchOffersRqDto) {
    return this.offersService.findAllByUser(dto);
  }

  @ApiOperation({ summary: 'Сделать оферту недействительной' })
  @ApiParam({
    name: 'id',
    example: '1'
  })
  @ApiQuery({
    name: 'type',
    required: false,
    type: () => String,
    enum: AccountDisableType,
    example: AccountDisableType.REGULAR
  })
  @ApiResponse({
    status: HttpStatus.OK
  })
  @HttpCode(HttpStatus.OK)
  @Delete(':id')
  softDelete(
    @Param('id', ParseIntPipe) id: number,
    @Query('type', new ParseEnumPipe(AccountDisableType, { optional: true }))
    type?: AccountDisableType
  ) {
    return this.offersService.remove(id, type || AccountDisableType.NONE);
  }
}
