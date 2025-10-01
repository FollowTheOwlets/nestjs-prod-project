import { IRequestConfig, RqMethod } from '~src/http/external-client/types';
import { ClientTelegramMessage } from '~src/http/external-client/api/client/types/client-telegram-message';

export interface IResponse {
  data: object;
}

export interface IRequest {
  data: ClientTelegramMessage;
}

const sendMessage = (host: string, payload: IRequest): IRequestConfig => ({
  host: {
    value: host
  },
  url: `/api/push/${payload.data.phone}`,
  method: RqMethod.POST,
  data: payload,
  timeout: 30000
});

export default {
  sendMessage,
  requestType: {} as IRequest,
  responseType: {} as IResponse
};
