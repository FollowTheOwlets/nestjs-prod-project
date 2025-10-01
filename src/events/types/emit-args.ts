import { EVENTS } from '~src/data/modules/outbox-events/enum/events';
import { PaymentEntity } from '~src/data/modules/payment/entities/payment.entity';
import { ActEntity } from '~src/data/modules/act/entities/act.entity';
import { AccountEntity } from '~src/data/modules/account/entities/account.entity';
import { CashierInfoToPayments } from '~src/data/modules/payment/types/cashier-info-to-payments';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';
import { OfferIndexEntity } from '~src/data/modules/offer-index/entities/offer-index.entity';
import { Maybe } from '~src/common/types/maybe';
import { CustomInternalServerException } from '~src/http/filter/http-exceptions.type';

export interface EmitArgs {
  [EVENTS.CASHIER_PAYMENT_EXPIRE]: {
    cashierInfo: CashierInfoToPayments['cashierInfo'];
    payments: PaymentEntity[];
  };
  [EVENTS.CASHIER_ACT_AUTO_CLOSE]: { act: ActEntity; link: string };
  [EVENTS.CASHIER_PAYMENT_DONE]: PaymentEntity;
  [EVENTS.CASHIER_EXCEPTION]: {
    retailPoint: string;
    loyaltyProgram: string;
    error: CustomInternalServerException | Error;
  };
  [EVENTS.CASHIER_ACT_CLOSE]: { act: ActEntity; link: string };
  [EVENTS.CASHIER_OFFER_FROM_CLIENT]: {
    offerIndex: Maybe<OfferIndexEntity>;
    client: ClientInfoEntity;
    link?: string;
  };

  [EVENTS.CLIENT_PAYMENT_EXPIRE]: PaymentEntity;
  [EVENTS.CLIENT_ACT_NEW]: { act: ActEntity; client: ClientInfoEntity; link: string };
  [EVENTS.CLIENT_ACCOUNT_NEW]: AccountEntity;
  [EVENTS.CLIENT_ACCOUNT_PATCH]: {
    firstUpdate: PaymentEntity;
    account: AccountEntity;
  };
  [EVENTS.CLIENT_PAYMENT_GIVEN]: PaymentEntity;
  [EVENTS.CLIENT_OFFER_CLOSE]: {
    offerIndex: OfferIndexEntity;
  };

  [EVENTS.CLIENT_EXCEPTION]: {
    client: ClientInfoEntity;
    error: CustomInternalServerException | Error;
  };

  [EVENTS.SYSTEM_GENERATE_OFFER]: {
    offerIndex: Maybe<OfferIndexEntity>;
    client: ClientInfoEntity;
  };
}
