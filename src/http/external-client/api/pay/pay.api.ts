import { Inject, Injectable } from '@nestjs/common';
import payMethod from './methods/pay.method';
import { ConfigService } from '@nestjs/config';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { generate } from 'otp-generator';
import { RetailConfigDataService } from '~src/data/modules/retail-config/retail-config-data.service';
import AbstractAPIRequest from '~src/http/external-client/api-request/abstract/api-request.service';

interface PayArgs {
  'club-id': string;
  'retail-point-id': string;
  'retail-product-type': string;
  'return-url': string;
  'callback-host': string;
}

@Injectable()
export class PayApi {
  constructor(
    @Inject() private readonly APIRequest: AbstractAPIRequest,
    private readonly configService: ConfigService,
    private readonly retailConfigService: RetailConfigDataService
  ) {}

  @Trace('PayApi.createExternalPayment')
  async createExternalPayment(payment: PaymentEntity) {
    type IResponse = typeof payMethod.responseType;

    const client = payment.account.client;
    const payArgs = this.configService.getOrThrow<PayArgs>('api.http.pay.args');
    const config = this.retailConfigService.get(client.retailPoint, client.loyaltyProgram);
    const orderId = `billing-${payment.id}-${config.retailPoint}-${generate(4, {
      upperCaseAlphabets: false,
      specialChars: false
    })}`;

    const commissions = config.commissions.map((c, i) => ({
      id: `${payment.id}-c-${i}`,
      code: `${payment.id}-c-${i}-code`,
      name: c.name,
      orderNum: 2 + i,
      price: (payment.cost * c.value) / 100,
      quantity: 1,
      sum: (payment.cost * c.value) / 100
    }));

    return await this.APIRequest.request<IResponse>(
      payMethod.pay({
        clubId: client.loyaltyProgram,
        retailPointId: client.retailPoint,
        orderId,
        goods: [
          {
            id: payment.id + '',
            code: payment.id + '-code',
            name: `Оплата по счету ${payment.account.name}`,
            orderNum: 1,
            price: payment.cost,
            quantity: 1,
            sum: payment.cost
          },
          ...commissions
        ],
        total: commissions.reduce((a, e) => a + e.sum, payment.cost),
        productType: payArgs['retail-product-type'],
        returnUrl: config.returnUrl,
        callbackUrl: `${this.configService.getOrThrow<PayArgs>('app.host')}/v1/pay-callback?paymentId=${payment.id}`
      })
    );
  }
}
