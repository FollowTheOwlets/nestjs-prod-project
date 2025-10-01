import { Between, LessThan, MoreThan } from 'typeorm';
import { DateCondition } from '~src/data/modules/payment/payment-data.service';

export class TypeormUtils {
  static getDateCondition({ startDate, endDate }: DateCondition) {
    if (startDate && endDate) {
      return Between(startDate, endDate);
    }
    if (endDate) {
      return LessThan(endDate);
    }
    if (startDate) {
      return MoreThan(startDate);
    }

    return undefined;
  }
}
