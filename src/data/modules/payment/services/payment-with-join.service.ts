import { Inject, Injectable } from '@nestjs/common';
import { Between, In, Repository } from 'typeorm';
import { PAYMENT_REPO_INJECT_KEY } from '~src/data/modules/payment/provider/payment-repository.provider';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';
import { CashierInfoToPayments } from '~src/data/modules/payment/types/cashier-info-to-payments';

@Injectable()
export class PaymentWithJoinService {
  constructor(
    @Inject(PAYMENT_REPO_INJECT_KEY)
    private readonly repository: Repository<PaymentEntity>
  ) {}

  async findAllByPlannedDateBetweenAndInStatusesGroupByCashierInfo(
    statuses: PaymentStatus[],
    startOfDay: Date,
    endOfDay: Date,
    clientPhone?: string,
    limit?: number,
    offset?: number
  ): Promise<CashierInfoToPayments[]> {
    const rawGroups = await this.repository
      .createQueryBuilder('payment')
      .innerJoin('payment.account', 'account')
      .innerJoin('account.client', 'client')
      .select('client.retailPoint', 'retailPoint')
      .addSelect('client.loyaltyProgram', 'loyaltyProgram')
      .where('payment.status IN (:...statuses)', { statuses })
      .andWhere('payment.planned_date BETWEEN :start AND :end', {
        start: startOfDay,
        end: endOfDay
      })
      .groupBy('client.retailPoint')
      .addGroupBy('client.loyaltyProgram')
      .orderBy('client.retailPoint', 'ASC')
      .addOrderBy('client.loyaltyProgram', 'ASC')
      .take(limit)
      .skip(offset)
      .getRawMany<{ retailPoint: string; loyaltyProgram: string }>();

    if (rawGroups.length === 0) {
      return [];
    }

    const groups = rawGroups.map((g) => ({
      retailPoint: g.retailPoint,
      loyaltyProgram: g.loyaltyProgram
    }));

    // 2) Подгружаем все платежи для найденных групп
    const allPayments = await this.repository.find({
      where: {
        status: In(statuses),
        plannedDate: Between(startOfDay, endOfDay),
        account: {
          client: {
            retailPoint: In(groups.map((g) => g.retailPoint)),
            loyaltyProgram: In(groups.map((g) => g.loyaltyProgram)),
            phone: clientPhone
          }
        }
      },
      relations: {
        act: true,
        account: { client: true }
      },
      order: {
        plannedDate: 'ASC'
      }
    });

    return groups.map(({ retailPoint, loyaltyProgram }) => {
      const paymentsGroup = statuses.reduce(
        (acc, status) => {
          acc[status] = [];
          return acc;
        },
        {} as Record<PaymentStatus, PaymentEntity[]>
      );

      allPayments
        .filter(
          (p) =>
            p.account.client.retailPoint === retailPoint &&
            p.account.client.loyaltyProgram === loyaltyProgram
        )
        .forEach((p) => {
          paymentsGroup[p.status].push(p);
        });

      return {
        cashierInfo: { retailPoint, loyaltyProgram },
        paymentsGroup
      };
    });
  }
}
