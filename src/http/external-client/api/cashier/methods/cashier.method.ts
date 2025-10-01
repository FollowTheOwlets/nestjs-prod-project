import { IRequestConfig, RqMethod } from '~src/http/external-client/types';
import { API_HOSTS } from '~src/http/external-client/enum/hosts.enum';
import { CashierTelegramMessage } from '~src/http/external-client/api/cashier/types/cashier-telegram-message';

export interface IRequest {
  data: CashierTelegramMessage;
}

export interface IResponse {
  data: object;
}

const sendMessage = (payload: IRequest): IRequestConfig => ({
  host: {
    env: API_HOSTS.CASHIER
  },
  url: `/api/push`,
  method: RqMethod.POST,
  data: payload,
  timeout: 30000
});

export default {
  sendMessage,
  requestType: {} as IRequest,
  responseType: {} as IResponse
};
