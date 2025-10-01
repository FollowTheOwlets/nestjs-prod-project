import { DataSource } from 'typeorm';
import { OfferIndexEntity } from '~src/data/modules/offer-index/entities/offer-index.entity';

export const OFFER_INDEX_REPO_INJECT_KEY = 'OFFER_INDEX_REPO';

export default {
  provide: OFFER_INDEX_REPO_INJECT_KEY,
  useFactory: (dataSource: DataSource) => dataSource.getRepository(OfferIndexEntity),
  inject: [DataSource]
};
