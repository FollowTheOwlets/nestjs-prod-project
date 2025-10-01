import { Injectable } from '@nestjs/common';
import { RetailConfigDataService } from '~src/data/modules/retail-config/retail-config-data.service';
import { RegisterPointRqDto } from '~src/http/modules/retail-config/dto/register-point-rq.dto';

@Injectable()
export class RetailConfigHttpService {
  constructor(private readonly dataService: RetailConfigDataService) {}

  async register(dto: RegisterPointRqDto) {
    await this.dataService.append({
      ...dto.data,
      offerIndex: 0
    });
  }

  async update(dto: RegisterPointRqDto) {
    await this.dataService.upsert({
      ...dto.data,
      offerIndex: 0
    });
  }
}
