import { Injectable } from '@nestjs/common';
import {
  CreateSingleAccountRqData,
  CreateSingleAccountRqDto
} from '~src/http/modules/account-payments/dto/create-single-account-rq.dto';
import {
  CreateRegularAccountRqData,
  CreateRegularAccountRqDto
} from '~src/http/modules/account-payments/dto/create-regular-account-rq.dto';
import { AccountEntity } from '~src/data/modules/account/entities/account.entity';
import { AccountDataService } from '~src/data/modules/account/account-data.service';
import { PaymentDataService } from '~src/data/modules/payment/payment-data.service';
import { AccountState } from '~src/data/modules/account/enum/account-state';
import { AccountType } from '~src/data/modules/account/enum/account-type';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { ClientInfoDataService } from '~src/data/modules/client-info/client-info-data.service';
import {
  CustomBadRequestException,
  CustomNotFoundException
} from '~src/http/filter/http-exceptions.type';
import { CreateAccountRsDto } from '~src/http/modules/account-payments/dto/create-account-rs.dto';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { DateUtils } from '~src/utils/date.utils';
import { OutboxEmitter } from '~src/events/emitter/outbox.emitter';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { PatchAccountRqDto } from '~src/http/modules/account-payments/dto/patch-account-rq.dto';
import { DeleteAccountRqDto } from '~src/http/modules/account-payments/dto/delete-account-rq.dto';
import { PatchAccountRsDto } from '~src/http/modules/account-payments/dto/patch-account-rs.dto';
import { OfferIndexDataService } from '~src/data/modules/offer-index/offer-index-data.service';
import { AccountDisableLogicService } from '~src/logic/modules/account-desable/account-disable-logic.service';

@Injectable()
export class AccountPaymentsHttpService {
  constructor(
    private readonly accountDataService: AccountDataService,
    private readonly paymentDataService: PaymentDataService,
    private readonly offerIndexDataService: OfferIndexDataService,
    private readonly clientInfoDataService: ClientInfoDataService,
    private readonly eventEmitter: OutboxEmitter,
    private readonly accountDisableService: AccountDisableLogicService
  ) {}

  @Trace('AccountPaymentsHttpService.createAccountAndRegularPayments')
  async createAccountAndRegularPayments(dto: CreateRegularAccountRqDto) {
    const account = await this.createAccount(dto.data, AccountType.REGULAR);
    account.payments = await this.createPayments(dto.data, account);
    this.eventEmitter.emit(EVENTS.CLIENT_ACCOUNT_NEW, account);
    return CreateAccountRsDto.fromAccountEntity(account);
  }

  @Trace('AccountPaymentsHttpService.createAccountAndSinglePayment')
  async createAccountAndSinglePayment(dto: CreateSingleAccountRqDto) {
    const account = await this.createAccount(dto.data, AccountType.SINGLE);

    const payment = await this.createPayment(dto.data, account);
    account.payments = [payment];

    /**
     * Теоретически если платеж единоразовый, то сразу просто выдаем платеж
     */
    this.eventEmitter.emit(EVENTS.CLIENT_PAYMENT_GIVEN, payment);
    return CreateAccountRsDto.fromAccountEntity(account);
  }

  @Trace('AccountPaymentsHttpService.createAccount')
  private async createAccount(data: CreateSingleAccountRqData, type: AccountType) {
    const client = await this.clientInfoDataService.findByPrimaryKey(
      data.phone,
      data.retailPoint,
      data.loyaltyProgram
    );

    if (!client) {
      throw new CustomBadRequestException(
        `Клиента с такими параметрами не существует ${data.phone} ${data.retailPoint} ${data.loyaltyProgram}`,
        'CL-404'
      );
    }

    const offer =
      await this.offerIndexDataService.findActualOfferByPhoneAndRetailPointAndLoyaltyProgram(
        data.phone,
        data.retailPoint,
        data.loyaltyProgram
      );

    if (!offer) {
      throw new CustomBadRequestException(
        `Попытка создать платеж на пользователя у которого не принята оферта: ${data.phone} ${data.retailPoint} ${data.loyaltyProgram}`,
        'CL-ALO'
      );
    }

    return await this.accountDataService.create({
      cost: data.cost,
      name: data.name,
      client: client,
      state: AccountState.CREATE,
      type: type
    });
  }

  @Trace('AccountPaymentsHttpService.createPayments')
  private async createPayments(data: CreateRegularAccountRqData, account: AccountEntity) {
    const payments: PaymentEntity[] = [];
    const localDate = DateUtils.toMoscowDate(data.plannedDate);
    for (let i = 0; i < data.monthsCount; i++) {
      payments.push(await this.createPayment(data, account, DateUtils.addMonths(localDate, i), i));
    }
    return payments;
  }

  @Trace('AccountPaymentsHttpService.createPayment')
  private async createPayment(
    data: CreateSingleAccountRqData,
    account: AccountEntity,
    plannedDate: Date = data.plannedDate,
    paymentNumber: number = 0
  ) {
    return await this.paymentDataService.create({
      account: account,
      plannedDate: plannedDate,
      cost: data.cost,
      status: PaymentStatus.CREATE,
      paymentNumber: paymentNumber
    });
  }

  @Trace('AccountPaymentsHttpService.patchAccount')
  async patchAccount({ data }: PatchAccountRqDto): Promise<PatchAccountRsDto> {
    const newData = {
      cost: data.cost,
      day: data.day
    };

    if (Object.keys(newData).length === 0) {
      throw new CustomBadRequestException(
        'Переданы только пустые параметры для обновления',
        'PCH-EMP'
      );
    }

    const account =
      await this.accountDataService.findActualByPhoneAndRetailPointAndLoyaltyProgramAndType(
        data.phone,
        data.retailPoint,
        data.loyaltyProgram,
        [AccountType.REGULAR]
      );

    if (!account) {
      throw new CustomNotFoundException('Не найден счет на оплату', 'PCH-ACC');
    }

    const payments = account.payments
      .filter((e) => {
        /* Получаем конец сегодняшнего дня по гринвичу (01.01.2025 21:00:00) */
        const { endOfDay } = DateUtils.getMoscowDayRange(DateUtils.today());

        /**
         *  Определяем дату для допустимости изменений
         *  DateUtils.setDayClamped(), устанавливает день месяца, но если такого дня нет, берёт последний день этого месяца.
         *  Или планируемая дата оплаты (если не пытаются обновить день в рамках PATCH метода)
         */
        const newDate = newData.day
          ? DateUtils.setDayClamped(e.plannedDate, newData.day)
          : e.plannedDate;

        /* true если новая планируемая дата позже чем конец сегодняшнего дня */
        return newDate.getTime() > endOfDay.getTime();
      })
      /* Сортируем по номеру платежа */
      .sort((a, b) => a.paymentNumber - b.paymentNumber)
      /* Мутируем платежи (обновляем согласно dto PATCH метода) */
      .map((e) => {
        e.plannedDate = newData.day
          ? DateUtils.setDayClamped(e.plannedDate, newData.day)
          : e.plannedDate;
        e.cost = newData.cost || e.cost;
        return e;
      });

    if (payments.length === 0) {
      throw new CustomNotFoundException(
        'Не найдено ни одного платежа, который можно было бы обновить',
        'PCH-PAY'
      );
    }

    const firstUpdate = payments[0];

    this.eventEmitter.emit(EVENTS.CLIENT_ACCOUNT_PATCH, {
      firstUpdate,
      account
    });

    const updated = await this.paymentDataService.update(payments);
    return {
      data: updated.map((p) => ({
        paymentNumber: p.paymentNumber,
        cost: p.cost,
        plannedDate: p.plannedDate,
        createdAt: p.createdAt
      }))
    };
  }

  @Trace('AccountPaymentsHttpService.cancelRegularAccount')
  async cancelRegularAccount({ data }: DeleteAccountRqDto) {
    await this.accountDisableService.disableAccounts(
      data.phone,
      data.retailPoint,
      data.loyaltyProgram,
      [AccountType.REGULAR]
    );
  }
}
