import { Inject, Injectable } from '@nestjs/common';
import { Between, In, IsNull, Repository } from 'typeorm';
import { PAYMENT_REPO_INJECT_KEY } from '~src/data/modules/payment/provider/payment-repository.provider';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { DateUtils } from '~src/utils/date.utils';
import { CashierInfoToPayments } from '~src/data/modules/payment/types/cashier-info-to-payments';
import { PaymentWithJoinService } from '~src/data/modules/payment/services/payment-with-join.service';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { TypeormUtils } from '~src/utils/typeorm.utils';

export interface DateCondition {
  startDate?: Date;
  endDate?: Date;
}

@Injectable()
export class PaymentDataService {
  constructor(
    @Inject(PAYMENT_REPO_INJECT_KEY)
    private readonly repository: Repository<PaymentEntity>,
    private readonly paymentWithJoinService: PaymentWithJoinService
  ) {}

  @Trace('PaymentDataService.create')
  async create(partial: Partial<PaymentEntity>) {
    const entity = this.repository.create(partial);
    return await this.repository.save(entity);
  }

  @Trace('PaymentDataService.updateStatus')
  async updateStatus(paymentId: number, status: PaymentStatus) {
    const payment = await this.repository.findOne({
      where: {
        id: paymentId
      },
      relations: {
        account: {
          client: true
        }
      }
    });
    if (payment) {
      payment.status = status;

      if (status === PaymentStatus.DONE) {
        payment.paymentAt = DateUtils.today();
      }

      await this.repository.save(payment);
    }
    return payment;
  }

  @Trace('PaymentDataService.findAllByIds')
  async findAllByIds(paymentIds: number[]): Promise<PaymentEntity[]> {
    return await this.repository.find({
      where: {
        id: In(paymentIds)
      },
      relations: {
        act: true,
        account: {
          client: true
        }
      }
    });
  }

  @Trace('PaymentDataService.findAllByClient')
  async findAllByClient(phone: string, startOfDay: Date, endOfDay: Date): Promise<PaymentEntity[]> {
    return await this.repository.find({
      where: {
        status: PaymentStatus.DONE,
        plannedDate: Between(startOfDay, endOfDay),
        act: IsNull(),
        account: {
          client: {
            phone
          }
        }
      },
      relations: {
        account: {
          client: true
        }
      }
    });
  }

  @Trace('PaymentDataService.findAllByClientPhoneAndPaymentAtBetweenWhereStatusIsDone')
  async findAllByClientPhoneAndPaymentAtBetweenWhereStatusIsDone(
    phone: string,
    condition: DateCondition
  ): Promise<PaymentEntity[]> {
    return await this.repository.find({
      where: {
        status: PaymentStatus.DONE,
        paymentAt: TypeormUtils.getDateCondition(condition),
        act: IsNull(),
        account: {
          client: {
            phone
          }
        }
      },
      relations: {
        account: {
          client: true
        }
      }
    });
  }

  @Trace('PaymentDataService.findAllByClientPhoneAndPlannedDateBetweenWhereStatusIsDone')
  async findAllByClientPhoneAndPlannedDateBetweenWhereStatusIsDone(
    phone: string,
    retailPoint: string,
    loyaltyProgram: string,
    condition: DateCondition
  ): Promise<PaymentEntity[]> {
    return await this.repository.find({
      where: {
        status: PaymentStatus.DONE,
        plannedDate: TypeormUtils.getDateCondition(condition),
        act: IsNull(),
        account: {
          client: {
            phone,
            retailPoint,
            loyaltyProgram
          }
        }
      },
      relations: {
        account: {
          client: true
        }
      }
    });
  }

  @Trace('PaymentDataService.findDistinctClientPhonesByPaymentAtBefore')
  async findDistinctClientPhonesByPaymentAtBefore(
    endDate: Date,
    limit?: number,
    offset?: number
  ): Promise<string[]> {
    const qb = this.repository
      .createQueryBuilder('payment')
      .innerJoin('payment.account', 'account')
      .innerJoin('account.client', 'client')
      .select('client.phone', 'phone')
      .distinct(true)
      .where('payment.payment_at <= :endDate', { endDate })
      .andWhere('payment.act_id IS NULL')
      .orderBy('client.phone', 'ASC');

    if (limit !== null) qb.take(limit);
    if (offset !== null) qb.skip(offset);

    const raws = await qb.getRawMany<{ phone: string }>();
    return raws.map((r) => r.phone);
  }

  @Trace('PaymentDataService.findAllByStatusAndPlannedDateInCondition')
  async findAllByStatusAndPlannedDateInCondition(
    status: PaymentStatus,
    condition: DateCondition,
    limit?: number,
    offset?: number
  ): Promise<PaymentEntity[]> {
    return this.repository.find({
      where: {
        status,
        plannedDate: TypeormUtils.getDateCondition(condition)
      },
      relations: {
        account: {
          client: true
        }
      },
      take: limit,
      skip: offset,
      order: {
        plannedDate: 'ASC'
      }
    });
  }

  @Trace('PaymentDataService.findAllByStatusAndPlannedDateBetweenGroupByCahierInfo')
  findAllByStatusAndPlannedDateBetweenGroupByCahierInfo(
    status: PaymentStatus,
    startOfDay: Date,
    endOfDay: Date,
    limit?: number,
    offset?: number
  ): Promise<CashierInfoToPayments[]> {
    return this.paymentWithJoinService.findAllByPlannedDateBetweenAndInStatusesGroupByCashierInfo(
      [status],
      startOfDay,
      endOfDay,
      undefined, // clientPhone
      limit,
      offset
    );
  }

  @Trace(
    'PaymentDataService.findAllByStatusClientRetailPointAndClientLoyaltyProgramAndPlannedDateBetween'
  )
  async findAllByStatusClientRetailPointAndClientLoyaltyProgramAndPlannedDateBetween(
    statuses: PaymentStatus[],
    loyaltyProgram: string,
    retailPoint: string,
    startOfDay: Date,
    endOfDay: Date,
    phone?: string
  ): Promise<CashierInfoToPayments | undefined> {
    // TODO: оптимизировать
    return (
      await this.paymentWithJoinService.findAllByPlannedDateBetweenAndInStatusesGroupByCashierInfo(
        statuses,
        startOfDay,
        endOfDay,
        phone
      )
    ).find(
      (e) =>
        e.cashierInfo.retailPoint === retailPoint && e.cashierInfo.loyaltyProgram === loyaltyProgram
    );
  }

  @Trace('PaymentDataService.update')
  async update(payments: PaymentEntity[]) {
    return await this.repository.save(payments);
  }
}
