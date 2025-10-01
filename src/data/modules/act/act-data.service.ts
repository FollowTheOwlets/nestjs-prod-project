import { Inject, Injectable } from '@nestjs/common';
import { LessThan, Repository } from 'typeorm';
import { ACT_REPO_INJECT_KEY } from '~src/data/modules/act/provider/act-repository.provider';
import { ActEntity } from '~src/data/modules/act/entities/act.entity';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { ActStatus } from '~src/data/modules/act/enum/act-status';
import { CustomBadRequestException } from '~src/http/filter/http-exceptions.type';
import { ConfigService } from '@nestjs/config';
import { DateUtils } from '~src/utils/date.utils';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { SearchActsRqData } from '~src/http/modules/act/dto/search-acts-rq.dto';
import { TypeormUtils } from '~src/utils/typeorm.utils';

@Injectable()
export class ActDataService {
  constructor(
    @Inject(ACT_REPO_INJECT_KEY)
    private readonly repository: Repository<ActEntity>,
    private readonly config: ConfigService
  ) {}

  @Trace('ActDataService.findById')
  findById(id: number): Promise<ActEntity | null> {
    return this.repository.findOneBy({ id });
  }

  @Trace('ActDataService.createActForPayments')
  async createActForPayments(payments: PaymentEntity[]): Promise<ActEntity> {
    const entity = this.repository.create({
      status: ActStatus.CREATED,
      payments: payments
    });
    return await this.repository.save(entity);
  }

  @Trace('ActDataService.updateActStatus')
  async updateActStatus(id: number, status: ActStatus): Promise<ActEntity | null> {
    const act = await this.repository.findOne({
      where: { id },
      relations: {
        payments: {
          account: {
            client: true
          }
        }
      }
    });

    if (!act) {
      return act;
    }

    if (act.status >= status) {
      throw new CustomBadRequestException(
        `Состояние акта уже ${ActStatus[act.status]}, а вы пытаетесь поставить ${ActStatus[status]}`,
        'ACT-STE'
      );
    }

    act.status = status;
    if ([ActStatus.SIGN, ActStatus.AUTO_SIGN].includes(status)) {
      act.signAt = DateUtils.today();
    }

    return await this.repository.save(act);
  }

  @Trace('ActDataService.findAllWaitActsBefore')
  async findAllWaitActsBefore(givenAtBefore: Date, limit?: number): Promise<ActEntity[]> {
    return await this.repository.find({
      where: {
        status: ActStatus.WAIT,
        givenAt: LessThan(givenAtBefore)
      },
      relations: {
        payments: true
      },
      take: limit,
      order: {
        givenAt: 'ASC'
      }
    });
  }

  @Trace('ActDataService.remove')
  async remove(entity: ActEntity) {
    return await this.repository.remove(entity);
  }

  @Trace('ActDataService.findAll')
  async findAll() {
    return await this.repository.find({
      relations: {
        payments: true
      }
    });
  }

  @Trace('ActHttpService.findAllByRetailPoint')
  async findAllByParams(data: SearchActsRqData) {
    return await this.repository.find({
      where: {
        createdAt: TypeormUtils.getDateCondition({
          startDate: data.createdAtAfter,
          endDate: data.createdAtBefore
        }),
        status: data.status,
        payments: {
          account: {
            client: {
              retailPoint: data.retailPoint,
              loyaltyProgram: data.loyaltyProgram,
              phone: data.phone
            }
          }
        }
      },
      relations: {
        payments: {
          account: {
            client: true
          }
        }
      }
    });
  }
}
