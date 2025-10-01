import { Inject, Injectable } from '@nestjs/common';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import convertMethod from '~src/http/external-client/api/convert-word-to-pdf/methods/convert.method';
import AbstractAPIRequest from '~src/http/external-client/api-request/abstract/api-request.service';

@Injectable()
export class ConvertApi {
  constructor(@Inject() private readonly APIRequest: AbstractAPIRequest) {}

  @Trace('ConvertApi.convert')
  async convert(buffer: ArrayBuffer) {
    type IResponse = typeof convertMethod.responseType;
    const response = await this.APIRequest.request<IResponse>(
      convertMethod.convert({
        data: buffer
      })
    );

    return response.data;
  }
}
