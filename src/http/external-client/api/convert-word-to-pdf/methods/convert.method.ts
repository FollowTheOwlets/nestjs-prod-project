import { IRequestConfig, RqMethod } from '~src/http/external-client/types';
import { API_HOSTS } from '~src/http/external-client/enum/hosts.enum';

export interface IRequest {
  data: ArrayBuffer;
}

const convert = (payload: IRequest): IRequestConfig => ({
  host: {
    env: API_HOSTS.WORD_TO_PDF
  },
  url: `/v1/convert`,
  method: RqMethod.POST,
  headers: {
    'Content-Type': 'application/octet-stream',
    Accept: 'application/octet-stream'
  },
  responseType: 'arraybuffer',
  data: payload.data,
  timeout: 10000,
  maxBodyLength: Infinity,
  maxContentLength: Infinity
});

export default {
  convert,
  requestType: {} as IRequest,
  responseType: {} as Buffer
};
