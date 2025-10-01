import { Inject, Injectable, Scope } from '@nestjs/common';

import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { AxiosResponse } from 'axios';
import { HttpClient } from '~src/http/external-client/api-request/http.client';
import { REQUEST } from '@nestjs/core';
import { v4 as uuidV4 } from 'uuid';
import { IRequestConfig } from '~src/http/external-client/types';

@Injectable({ scope: Scope.REQUEST })
export class CrossAPIRequest {
  constructor(
    private readonly httpClient: HttpClient,
    @Inject(REQUEST) private readonly rq: Request
  ) {}

  @Trace('CrossAPIRequest.request')
  async request<T>(requestConfig: IRequestConfig): Promise<AxiosResponse<T> | never> {
    return await this.httpClient.request(
      requestConfig,
      {},
      this.rq.headers ? this.rq.headers['x-request-id'] : uuidV4()
    );
  }
}
