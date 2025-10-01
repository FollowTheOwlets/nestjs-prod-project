import { AxiosRequestConfig } from 'axios';

export enum RqMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE'
}

export type AuthConfig = {
  header: string;
  type: 'Basic';
  configKey?: string;
  value?: string;
};

/**
 * Небольшая доработка для AxiosRequestConfig
 * Проброс хоста, метода и секрета
 */
export type IRequestConfig = Omit<AxiosRequestConfig, 'method'> & {
  host: {
    env?: string;
    value?: string;
  };
  method: RqMethod;
  authHeaders?: AuthConfig[];
};

export type IRetryRequestConfig = IRequestConfig & {
  interval?: number;
  attempts?: number;
};
