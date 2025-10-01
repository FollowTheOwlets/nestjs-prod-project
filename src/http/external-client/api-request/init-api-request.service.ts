import { Injectable } from '@nestjs/common';

import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { AxiosResponse } from 'axios';
import { v4 as uuidV4 } from 'uuid';
import { HttpClient } from '~src/http/external-client/api-request/http.client';
import { IRequestConfig } from '~src/http/external-client/types';

@Injectable()
export class InitAPIRequest {
  constructor(private readonly httpClient: HttpClient) {}

  @Trace('CrossAPIRequest.request')
  async request<T>(requestConfig: IRequestConfig): Promise<AxiosResponse<T> | never> {
    return await this.httpClient.request(requestConfig, {}, uuidV4());
  }
}
