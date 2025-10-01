import { Inject, Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { OfferIndexEntity } from '~src/data/modules/offer-index/entities/offer-index.entity';
import { OFFER_INDEX_REPO_INJECT_KEY } from '~src/data/modules/offer-index/provider/offer-index.provider';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';

@Injectable()
export class OfferIndexDataService {
  constructor(
    @Inject(OFFER_INDEX_REPO_INJECT_KEY)
    private readonly repository: Repository<OfferIndexEntity>
  ) {}

  @Trace('OfferIndexDataService.create')
  async create(
    client: ClientInfoEntity,
    hasS3Save: boolean,
    number: string,
    createdAt?: Date
  ): Promise<OfferIndexEntity> {
    const entity = this.repository.create({
      numberCode: number,
      hasS3Save,
      clientPhone: client.phone,
      createdAt,
      retailPoint: client.retailPoint,
      loyaltyProgram: client.loyaltyProgram
    });
    return await this.repository.save(entity);
  }

  @Trace('OfferIndexDataService.findOffersByPhoneAndRetailPointAndLoyaltyProgram')
  async findOffersByPhoneAndRetailPointAndLoyaltyProgram(
    clientPhone: string,
    retailPoint: string,
    loyaltyProgram: string,
    limit?: number,
    offset?: number
  ): Promise<OfferIndexEntity[]> {
    return await this.repository.find({
      where: { clientPhone, retailPoint, loyaltyProgram },
      order: {
        id: 'DESC'
      },
      take: limit,
      skip: offset
    });
  }

  @Trace('OfferIndexDataService.findOffersByCodeAndRetailPointAndLoyaltyProgram')
  async findOfferByCodeAndRetailPointAndLoyaltyProgram(
    numberCode: string,
    retailPoint: string,
    loyaltyProgram: string
  ): Promise<OfferIndexEntity | null> {
    return await this.repository.findOneBy({ numberCode, retailPoint, loyaltyProgram });
  }

  @Trace('OfferIndexDataService.findActualOffersByPhoneAndRetailPointAndLoyaltyProgram')
  async findActualOfferByPhoneAndRetailPointAndLoyaltyProgram(
    clientPhone: string,
    retailPoint: string,
    loyaltyProgram: string
  ): Promise<OfferIndexEntity | null> {
    return await this.repository.findOne({
      where: { clientPhone, retailPoint, loyaltyProgram, isActual: true },
      order: {
        id: 'DESC'
      }
    });
  }

  @Trace('OfferIndexDataService.findOffersByPhone')
  async findOffersByPhone(clientPhone: string): Promise<OfferIndexEntity[]> {
    return await this.repository.find({
      where: { clientPhone },
      order: {
        id: 'DESC'
      }
    });
  }

  @Trace('OfferIndexDataService.remove')
  async remove(offerIndex: OfferIndexEntity) {
    if (await this.repository.findOneBy({ id: offerIndex.id })) {
      return await this.repository.remove(offerIndex);
    }
  }

  @Trace('OfferIndexDataService.softRemove')
  async softRemove(offerIndex: OfferIndexEntity) {
    return await this.repository.save({
      ...offerIndex,
      isActual: false
    });
  }

  @Trace('OfferIndexDataService.findOfferById')
  async findOfferById(id: number) {
    return await this.repository.findOneBy({ id });
  }

  @Trace('OfferIndexDataService.findLastOfferByRetailPointAndLoyaltyProgram')
  async findLastOfferByRetailPointAndLoyaltyProgram(retailPoint: string, loyaltyProgram: string) {
    const qb = this.repository
      .createQueryBuilder('o')
      .where('o.loyaltyProgram = :lp', { lp: loyaltyProgram })
      .andWhere('o.retailPoint    = :rp', { rp: retailPoint })
      .orderBy('CAST(o.numberCode AS INTEGER)', 'DESC');

    return qb.getOne();
  }
}
