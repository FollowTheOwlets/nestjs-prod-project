import { IRequestConfig, RqMethod } from '~src/http/external-client/types';
import { API_HOSTS } from '~src/http/external-client/enum/hosts.enum';
import { API_SECRET } from '~src/http/external-client/enum/secret.enum';

export interface IRequest {
  clubId: string;
  retailPointId: string;
  orderId: string;
  productType: string;
  goods: {
    id: string;
    code: string;
    name: string;
    price: number;
    quantity: number;
    sum: number;
  }[];
  total: number;
  returnUrl: string;
  callbackUrl: string;
}

export interface IResponse {
  data: {
    formUrl: string;
    ps_id: string;
  };
  error?: string;
}

const pay = (payload: IRequest): IRequestConfig => ({
  host: {
    env: API_HOSTS.PAY
  },
  url: `/pay`,
  method: RqMethod.POST,
  authHeaders: [
    {
      header: 'Authorization',
      type: 'Basic',
      configKey: API_SECRET.PAY
    }
  ],
  data: payload,
  timeout: 30000
});

export default {
  pay,
  requestType: {} as IRequest,
  responseType: {} as IResponse
};
