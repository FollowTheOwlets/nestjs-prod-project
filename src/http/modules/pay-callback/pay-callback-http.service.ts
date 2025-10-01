import { Injectable } from '@nestjs/common';
import { PayCallbackRsDto } from '~src/http/modules/pay-callback/dto/pay-callback-rs.dto';
import { PaymentDataService } from '~src/data/modules/payment/payment-data.service';
import { CustomNotFoundException } from '~src/http/filter/http-exceptions.type';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';

@Injectable()
export class PayCallbackHttpService {
  constructor(
    private readonly paymentDataService: PaymentDataService,
    private readonly eventEmitter: OutboxEmitter
  ) {}

  @Trace('PayCallbackHttpService.payCallback')
  async payCallback(paymentId: number): Promise<PayCallbackRsDto> {
    const payment = await this.paymentDataService.updateStatus(paymentId, PaymentStatus.DONE);

    if (payment === null) {
      throw new CustomNotFoundException(`Оплата с таким id = ${paymentId} не найдена.`, 'PMT-NTF');
    }
    this.eventEmitter.emit(EVENTS.CASHIER_PAYMENT_DONE, payment);
    return {
      data: {
        plannedDate: payment.plannedDate,
        status: payment.status,
        cost: payment.cost,
        paymentNumber: payment.paymentNumber,
        paymentAt: payment.paymentAt || null
      }
    };
  }
}
