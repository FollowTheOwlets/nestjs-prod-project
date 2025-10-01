import { Injectable, Logger } from '@nestjs/common';
import * as https from 'https';
import { TraceService } from '~src/telemetry/trace/trace.service';
import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { context, propagation, Span } from '@opentelemetry/api';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { TRACERS } from '~src/telemetry/trace/const/const';
import { ConfigService } from '@nestjs/config';
import { IRequestConfig, RqMethod } from '~src/http/external-client/types';

@Injectable()
export class HttpClient {
  private readonly systemHeaders: { 'x-api-key': string };
  private static agent: https.Agent;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: Logger,
    private readonly traceService: TraceService
  ) {}

  async initStaticAgent(): Promise<void> {
    HttpClient.agent = new https.Agent({ rejectUnauthorized: false });
  }

  @Trace('request', { root: false }, { logInput: false, logOutput: false }, TRACERS.EXTERNAL_RQ)
  async request<T>(
    requestConfig: IRequestConfig,
    crossHeaders: Record<string, string | string[]>,
    xRId: string
  ): Promise<AxiosResponse<T> | never> {
    if (!HttpClient.agent) await this.initStaticAgent();
    const axiosConfig = this.prepareRequestConfig(requestConfig, crossHeaders, xRId);

    const currentSpan = this.traceService.getSpan();
    try {
      this.traceRequest(currentSpan, axiosConfig);

      const response = await axios.request({
        ...axiosConfig,
        httpsAgent: HttpClient.agent
      });

      this.traceResponse(currentSpan, axiosConfig, response);

      return response;
    } catch (error) {
      this.traceErrorResponse(currentSpan, axiosConfig, error);
      throw error;
    } finally {
      currentSpan.end();
    }
  }

  traceRequest(currentSpan: Span, config: AxiosRequestConfig) {
    this.traceService.traceOutgoingRequest(
      {
        method: config.method,
        'x-request-id': config.headers ? config.headers['x-request-id'] : '',
        url: config.url || '',
        headers: config.headers as Record<string, string>,
        body: config.data
      },
      currentSpan
    );
  }

  traceResponse(currentSpan: Span, config: AxiosRequestConfig, response: AxiosResponse) {
    this.traceService.traceOutgoingResponse(
      {
        code: response.status,
        'x-request-id': config.headers ? config.headers['x-request-id'] : '',
        headers: { ...response.headers, ...response?.config?.headers },
        body: response.data
      },
      currentSpan
    );
  }

  traceErrorResponse(currentSpan: Span, config: AxiosRequestConfig, error: Error) {
    if (error instanceof AxiosError) {
      const axiosError = error as any;

      if (axiosError.response) {
        this.traceService.traceOutgoingResponse(
          {
            code: axiosError.response.status,
            'x-request-id': config.headers ? config.headers['x-request-id'] : '',
            headers: { ...axiosError.response?.headers, ...axiosError.response?.config?.headers },
            body: axiosError.response?.data
          },
          currentSpan
        );
      }
    }

    this.logger.error('API Request error:', error.message);
    this.traceService.recordException(error);
  }

  private prepareRequestConfig(
    requestConfig: IRequestConfig,
    crossHeaders: Record<string, string | string[]>,
    xRId: string
  ): AxiosRequestConfig {
    const { data, headers, authHeaders, host, url, ...rest } = requestConfig;

    const hostFromConfig = this.getHost(host);
    const currentSpan = this.traceService.getSpan();
    currentSpan.updateName(`HTTP ${requestConfig.method} ${hostFromConfig}${requestConfig.url}`);

    propagation.inject(context.active(), headers);

    const preHeaders = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/plain',
      ...this.systemHeaders,
      ...headers,
      'x-request-id': xRId
    };

    const config: AxiosRequestConfig = {
      ...rest,
      url: hostFromConfig + url,
      headers: preHeaders
    };

    if (authHeaders) {
      config.headers = {
        ...config.headers,
        ...authHeaders.reduce((acc, auth) => {
          acc[auth.header] =
            `${auth.type} ${auth.configKey ? this.configService.get<string>(auth.configKey) : auth.value}`;

          return acc;
        }, {})
      };
    }

    if (![RqMethod.GET].includes(requestConfig.method) && data) {
      if (preHeaders['Content-Type'] === 'application/json') {
        config.data = JSON.stringify(data);
        return config;
      }
      config.data = data;
    }
    return config;
  }

  private getHost(host: IRequestConfig['host']) {
    if (host.value) {
      return host.value;
    }
    if (host.env) {
      return this.configService.getOrThrow<string>(host.env);
    }

    throw new Error(`Unsupported host ${host.env} ${host.value}`);
  }

  async retry<T>(
    requestConfig: IRequestConfig,
    crossHeaders: Record<string, string | string[]>,
    xRId: string,
    opt: { attempts: number; interval: number }
  ): Promise<AxiosResponse<T> | never> {
    opt.attempts -= 1;
    return this.request<T>(requestConfig, crossHeaders, xRId).catch((err) => {
      if (opt.attempts) {
        return this.retry<T>(requestConfig, crossHeaders, xRId, {
          attempts: opt.attempts - 1,
          interval: opt.interval
        });
      }
      return err;
    });
  }
}
