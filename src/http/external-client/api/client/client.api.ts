import { Inject, Injectable } from '@nestjs/common';
import clientMethod from './methods/client.method';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { RetailConfigDataService } from '~src/data/modules/retail-config/retail-config-data.service';
import AbstractAPIRequest from '~src/http/external-client/api-request/abstract/api-request.service';
import clientNewactMethod from '~src/http/external-client/api/client/methods/client-newact.method';

@Injectable()
export class ClientApi {
  constructor(
    @Inject() private readonly APIRequest: AbstractAPIRequest,
    private readonly config: RetailConfigDataService
  ) {}

  @Trace('ClientApi.sendMessage')
  async sendMessage(payload: typeof clientMethod.requestType) {
    type IResponse = typeof clientMethod.responseType;
    const config = this.config.get(payload.data.retail_point, payload.data.loyalty_program);
    return await this.APIRequest.request<IResponse>(clientMethod.sendMessage(config.host, payload));
  }

  @Trace('ClientApi.sendMessageAboutNewAct')
  async sendMessageAboutNewAct(payload: typeof clientNewactMethod.requestType) {
    type IResponse = typeof clientNewactMethod.responseType;
    const config = this.config.get(payload.data.retail_point, payload.data.loyalty_program);
    return await this.APIRequest.request<IResponse>(
      clientNewactMethod.sendMessageAboutNewAct(config.host, payload)
    );
  }
}
