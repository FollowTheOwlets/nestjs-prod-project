import { Inject, Injectable } from '@nestjs/common';
import {
  ClientInfoEntity,
  ClientInfoType
} from '~src/data/modules/client-info/entities/client-info.entity';
import { DeepPartial, Repository } from 'typeorm';
import { CLIENT_INFO_REPO_INJECT_KEY } from '~src/data/modules/client-info/provider/client-info-repository.provider';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { ClientFlInfoEntity } from '~src/data/modules/client-info/entities/client-fl-info.entity';
import { ClientUlInfoEntity } from '~src/data/modules/client-info/entities/client-ul-info.entity';
import { ClientIpInfoEntity } from '~src/data/modules/client-info/entities/client-ip-info.entity';
import { CustomUnprocessableEntityException } from '~src/http/filter/http-exceptions.type';
import { CLIENT_UL_INFO_REPO_INJECT_KEY } from '~src/data/modules/client-info/provider/client-ul-info-repository.provider';
import { CLIENT_FL_INFO_REPO_INJECT_KEY } from '~src/data/modules/client-info/provider/client-fl-info-repository.provider';
import { CLIENT_IP_INFO_REPO_INJECT_KEY } from '~src/data/modules/client-info/provider/client-ip-info-repository.provider';

@Injectable()
export class ClientInfoDataService {
  constructor(
    @Inject(CLIENT_INFO_REPO_INJECT_KEY)
    private readonly repository: Repository<ClientInfoEntity>,
    @Inject(CLIENT_FL_INFO_REPO_INJECT_KEY)
    private readonly flRepository: Repository<ClientFlInfoEntity>,
    @Inject(CLIENT_IP_INFO_REPO_INJECT_KEY)
    private readonly ipRepository: Repository<ClientIpInfoEntity>,
    @Inject(CLIENT_UL_INFO_REPO_INJECT_KEY)
    private readonly ulRepository: Repository<ClientUlInfoEntity>
  ) {}

  @Trace('ActDataService.findAllByUserInfoPartialLimitOffset')
  async findAllByUserInfoPartialLimitOffset(
    loyaltyProgram: string,
    retailPoint: string,
    limit: number = 10,
    offset: number = 0
  ) {
    const qb = this.repository
      .createQueryBuilder('client')
      .leftJoinAndSelect('client.offers', 'offer')
      .leftJoinAndSelect('client.flInfo', 'flInfo')
      .leftJoinAndSelect('client.ipInfo', 'ipInfo')
      .leftJoinAndSelect('client.ulInfo', 'ulInfo')
      .limit(limit)
      .offset(offset)
      .where('client.loyaltyProgram = :loyaltyProgram', { loyaltyProgram })
      .andWhere('client.retailPoint = :retailPoint', { retailPoint });
    return qb.getMany();
  }

  @Trace('ActDataService.create')
  async create(
    partial: DeepPartial<ClientInfoEntity>,
    info:
      | DeepPartial<ClientFlInfoEntity>
      | DeepPartial<ClientUlInfoEntity>
      | DeepPartial<ClientIpInfoEntity>
  ) {
    const entity = this.repository.create(partial);
    const created = await this.repository.save(entity);

    try {
      switch (partial.clientType) {
        case ClientInfoType.IP:
          await this.createDynamicInfo(created, info, this.ipRepository);
          break;
        case ClientInfoType.FL:
          await this.createDynamicInfo(created, info, this.flRepository);
          break;
        case ClientInfoType.UL:
          await this.createDynamicInfo(created, info, this.ulRepository);
          break;
        default:
          throw new CustomUnprocessableEntityException(
            'Не определен тип клиента (IP, FL, UL)',
            'NTF-CLIF'
          );
      }
    } catch (e) {
      await this.repository.remove(entity);
      throw e;
    }

    return await this.repository.findOneOrFail({
      where: {
        uuid: entity.uuid
      },
      relations: {
        flInfo: true,
        ipInfo: true,
        ulInfo: true
      }
    });
  }

  @Trace('ActDataService.findById')
  findByPrimaryKey(
    phone: string,
    retailPoint: string,
    loyaltyProgram: string
  ): Promise<ClientInfoEntity | null> {
    return this.repository.findOne({
      where: { phone, retailPoint, loyaltyProgram },
      relations: {
        offers: true,
        flInfo: true,
        ipInfo: true,
        ulInfo: true
      }
    });
  }

  @Trace('ActDataService.findByPaymentId')
  async findByPaymentId(paymentId: number) {
    return this.repository
      .createQueryBuilder('client')
      .innerJoin('client.accounts', 'account')
      .innerJoin('account.payments', 'payment')
      .where('payment.id = :paymentId', { paymentId })
      .getOne();
  }

  @Trace('ActDataService.remove')
  async remove(clientInfoEntity: ClientInfoEntity) {
    return this.repository.remove(clientInfoEntity);
  }

  @Trace('ActDataService.createDynamicInfo')
  private async createDynamicInfo<
    T extends ClientFlInfoEntity | ClientUlInfoEntity | ClientIpInfoEntity
  >(base: ClientInfoEntity, info: DeepPartial<T>, repo: Repository<T>): Promise<T> {
    const entity = repo.create({
      ...info,
      retailPoint: base.retailPoint,
      phone: base.phone,
      loyaltyProgram: base.loyaltyProgram
    });
    return await repo.save(entity);
  }

  @Trace('ActDataService.findAllByPhone')
  findAllByPhone(phone: string): Promise<ClientInfoEntity[]> {
    return this.repository.find({
      where: {
        phone
      },
      relations: {
        flInfo: true,
        ipInfo: true,
        ulInfo: true
      }
    });
  }
}
