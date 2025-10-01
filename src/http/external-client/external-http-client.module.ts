import { Global, Module } from '@nestjs/common';
import { ConvertApi } from '~src/http/external-client/api/convert-word-to-pdf/convert.api';
import { ClientApi } from '~src/http/external-client/api/client/client.api';
import { CashierApi } from '~src/http/external-client/api/cashier/cashier.api';
import { RetailConfigDataModule } from '~src/data/modules/retail-config/retail-config-data.module';
import { PayApi } from '~src/http/external-client/api/pay/pay.api';
import AbstractAPIRequest from '~src/http/external-client/api-request/abstract/api-request.service';
import { CrossAPIRequest } from '~src/http/external-client/api-request/cross-api-request.service';
import { InitAPIRequest } from '~src/http/external-client/api-request/init-api-request.service';
import { HttpClient } from '~src/http/external-client/api-request/http.client';

@Global()
@Module({
  imports: [RetailConfigDataModule],
  providers: [
    ConvertApi,
    PayApi,
    ClientApi,
    CashierApi,
    HttpClient,
    CrossAPIRequest,
    InitAPIRequest,
    {
      provide: AbstractAPIRequest,
      useExisting: InitAPIRequest
    }
  ],
  exports: [ConvertApi, PayApi, ClientApi, CashierApi, HttpClient, CrossAPIRequest, InitAPIRequest]
})
export class ExternalHttpClientModule {}
