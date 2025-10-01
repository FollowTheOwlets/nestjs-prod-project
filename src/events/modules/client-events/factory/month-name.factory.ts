export class MonthNameFactory {
  // Массив названий месяцев в родительном падеже
  private static readonly genitiveMonthNames: string[] = [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря'
  ];

  /**
   * Возвращает название месяца даты в родительном падеже.
   * @param date — экземпляр Date
   * @returns строка вида "января", "февраля" и т.д.
   */
  static get(date: Date): string {
    return MonthNameFactory.genitiveMonthNames[date.getMonth()];
  }
}
