import { IRequestConfig, RqMethod } from '~src/http/external-client/types';

export interface IResponse {
  data: object;
}

export interface IRequest {
  phone: string;
  data: {
    act_link: string;
    act_number: number;
    retail_point: string;
    loyalty_program: string;
  };
}

const sendMessageAboutNewAct = (host: string, payload: IRequest): IRequestConfig => ({
  host: {
    value: host
  },
  url: `/api/push/newact/${payload.phone}`,
  method: RqMethod.POST,
  data: {
    data: payload.data
  },
  timeout: 30000
});

export default {
  sendMessageAboutNewAct,
  requestType: {} as IRequest,
  responseType: {} as IResponse
};
