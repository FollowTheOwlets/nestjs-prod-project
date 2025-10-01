import { Inject, Injectable } from '@nestjs/common';
import { AccountEntity } from '~src/data/modules/account/entities/account.entity';
import { In, Repository } from 'typeorm';
import { ACCOUNT_REPO_INJECT_KEY } from '~src/data/modules/account/provider/account-repository.provider';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { AccountState } from '~src/data/modules/account/enum/account-state';
import { AccountType } from '~src/data/modules/account/enum/account-type';
import { PaymentStatus } from '~src/data/modules/payment/enum/payment-status';

@Injectable()
export class AccountDataService {
  constructor(
    @Inject(ACCOUNT_REPO_INJECT_KEY)
    private readonly repository: Repository<AccountEntity>
  ) {}

  @Trace('AccountDataService.create')
  async create(partial: Partial<AccountEntity>) {
    const entity = this.repository.create(partial);
    return await this.repository.save(entity);
  }

  @Trace('AccountDataService.findById')
  async findById(id: number) {
    return await this.repository.findOne({
      where: { id },
      relations: {
        payments: true,
        client: true
      }
    });
  }

  @Trace('AccountDataService.findActualByPhoneAndRetailPointAndLoyaltyProgramAndType')
  async findActualByPhoneAndRetailPointAndLoyaltyProgramAndType(
    phone: string,
    retailPoint: string,
    loyaltyProgram: string,
    types?: AccountType[]
  ) {
    return await this.repository.findOne({
      where: {
        state: AccountState.CREATE,
        type: types ? In(types) : undefined,
        client: {
          phone,
          retailPoint,
          loyaltyProgram
        }
      },
      relations: {
        payments: true,
        client: {
          offers: true
        }
      }
    });
  }

  @Trace('AccountDataService.findAllActualByPhoneAndRetailPointAndLoyaltyProgramAndType')
  async findAllActualByPhoneAndRetailPointAndLoyaltyProgramAndType(
    phone: string,
    retailPoint: string,
    loyaltyProgram: string,
    types?: AccountType[]
  ) {
    return await this.repository.find({
      where: {
        state: AccountState.CREATE,
        type: types ? In(types) : undefined,
        client: {
          phone,
          retailPoint,
          loyaltyProgram
        }
      },
      relations: {
        payments: true,
        client: {
          offers: true
        }
      }
    });
  }

  @Trace('AccountDataService.cancel')
  async cancel(account: AccountEntity) {
    return await this.repository.update(
      {
        id: account.id
      },
      {
        state: AccountState.CANCEL
      }
    );
  }

  @Trace('AccountDataService.cancelAll')
  async cancelAll(accounts: AccountEntity[]) {
    return await this.repository.update(
      {
        id: In(accounts.map((a) => a.id))
      },
      {
        state: AccountState.CANCEL
      }
    );
  }

  @Trace('AccountDataService.findAllActualByPhone')
  findAllActualByPhone(phone: string): Promise<AccountEntity[]> {
    return this.repository.find({
      where: {
        state: AccountState.CREATE,
        client: {
          phone
        }
      },
      relations: {
        payments: true,
        client: true
      }
    });
  }

  @Trace('AccountDataService.maybeEndAccount')
  async maybeEndAccounts(paymentIds: number[]) {
    const entities = await this.repository.find({
      where: {
        payments: {
          id: In(paymentIds)
        }
      },
      relations: {
        payments: true
      }
    });

    const updated = entities.filter((entity: AccountEntity) => {
      return !entity.payments.find((p) =>
        [PaymentStatus.GIVE, PaymentStatus.DONE].includes(p.status)
      );
    });

    await this.repository.update(
      {
        id: In(updated.map((p) => p.id))
      },
      { state: AccountState.END }
    );
  }
}
