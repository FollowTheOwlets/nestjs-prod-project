import { AxiosResponse } from 'axios';
import { IRequestConfig } from '~src/http/external-client/types';

abstract class AbstractAPIRequest {
  abstract request<T>(requestConfig: IRequestConfig): Promise<AxiosResponse<T> | never>;
}

export default AbstractAPIRequest;
