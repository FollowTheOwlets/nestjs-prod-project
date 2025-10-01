import { Inject, Injectable } from '@nestjs/common';
import cashierMethod from './methods/cashier.method';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import AbstractAPIRequest from '~src/http/external-client/api-request/abstract/api-request.service';

@Injectable()
export class CashierApi {
  constructor(@Inject() private readonly APIRequest: AbstractAPIRequest) {}

  @Trace('CashierApi.sendMessage')
  async sendMessage(payload: typeof cashierMethod.requestType) {
    type IResponse = typeof cashierMethod.responseType;
    return await this.APIRequest.request<IResponse>(cashierMethod.sendMessage(payload));
  }
}
