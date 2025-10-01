import { Injectable } from '@nestjs/common';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { AccountDataService } from '~src/data/modules/account/account-data.service';
import { PaymentDataService } from '~src/data/modules/payment/payment-data.service';
import { CreateActLogicService } from '~src/logic/modules/create-act/create-act-logic.service';
import { DateUtils } from '~src/utils/date.utils';
import { ClientInfoDataService } from '~src/data/modules/client-info/client-info-data.service';
import {
  CustomBadRequestException,
  CustomNotFoundException
} from '~src/http/filter/http-exceptions.type';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';
import { AccountType } from '~src/data/modules/account/enum/account-type';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';

@Injectable()
export class AccountDisableLogicService {
  constructor(
    private readonly accountDataService: AccountDataService,
    private readonly paymentDataService: PaymentDataService,
    private readonly clientInfoService: ClientInfoDataService,
    private readonly createActLogicService: CreateActLogicService
  ) {}

  @Trace('AccountDisableService.disableAccounts')
  async disableAccounts(
    phone: string,
    retailPoint: string,
    loyaltyProgram: string,
    types: AccountType[]
  ) {
    const accounts =
      await this.accountDataService.findAllActualByPhoneAndRetailPointAndLoyaltyProgramAndType(
        phone,
        retailPoint,
        loyaltyProgram,
        types
      );

    if (accounts.length === 0) {
      return;
    }

    const client = await this.clientInfoService.findByPrimaryKey(
      phone,
      retailPoint,
      loyaltyProgram
    );

    await this.createActForCancelPayments(
      accounts.flatMap((a) => a.payments),
      client
    );

    await this.accountDataService.cancelAll(accounts);
  }

  @Trace('AccountDisableService.createActForCancelPayments')
  async createActForCancelPayments(
    futurePayments: PaymentEntity[],
    client: ClientInfoEntity | null
  ) {
    if (!client) {
      throw new CustomNotFoundException(
        'Не найдена сущность пользователя для отключения от счета',
        'ACU-NTF'
      );
    }

    if (!client.offers.find((o) => o.isActual)) {
      throw new CustomBadRequestException(
        `Попытка отключения от счета для клиента не принявшего оферту`,
        'CL-404'
      );
    }

    const { endOfDay } = DateUtils.getMoscowDayRange(DateUtils.today());
    const donePayments =
      await this.paymentDataService.findAllByClientPhoneAndPaymentAtBetweenWhereStatusIsDone(
        client.phone,
        { endDate: endOfDay }
      );

    const payments = futurePayments
      .filter((e) => e.status === PaymentStatus.CREATE || e.status === PaymentStatus.GIVE)
      .map((e) => {
        e.status = PaymentStatus.CANCEL;
        return e;
      });

    if (donePayments.length === 0) return;
    await this.createActLogicService.createAct(client.offers[0], donePayments, client);

    await this.paymentDataService.update(payments);
  }
}
