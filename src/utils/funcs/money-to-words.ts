/** Функция для выбора нужной формы слова по числу
 * @param number
 * @param forms
 */
function morph(number: number, forms: string[]): string {
  const n = Math.abs(number) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

// Перевод числа 0–999 в слова
function tripletToWords(n: number, gender: 0 | 1): string {
  const hundreds = [
    '',
    'сто',
    'двести',
    'триста',
    'четыреста',
    'пятьсот',
    'шестьсот',
    'семьсот',
    'восемьсот',
    'девятьсот'
  ];
  const tens = [
    '',
    'десять',
    'двадцать',
    'тридцать',
    'сорок',
    'пятьдесят',
    'шестьдесят',
    'семьдесят',
    'восемьдесят',
    'девяносто'
  ];
  const teens = [
    'десять',
    'одиннадцать',
    'двенадцать',
    'тринадцать',
    'четырнадцать',
    'пятнадцать',
    'шестнадцать',
    'семнадцать',
    'восемнадцать',
    'девятнадцать'
  ];
  const units: [string, string][] = [
    ['ноль', 'ноль'], // ноль (м/ж не важно)
    ['один', 'одна'],
    ['два', 'две'],
    ['три', 'три'],
    ['четыре', 'четыре'],
    ['пять', 'пять'],
    ['шесть', 'шесть'],
    ['семь', 'семь'],
    ['восемь', 'восемь'],
    ['девять', 'девять']
  ];

  let words: string[] = [];

  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const u = n % 10;

  if (hundreds[h]) words.push(hundreds[h]);

  if (t > 1) {
    words.push(tens[t]);
    if (u) {
      words.push(units[u][gender]);
    }
  } else if (t === 1) {
    words.push(teens[u]);
  } else {
    if (u || words.length === 0) {
      words.push(units[u][gender]);
    }
  }

  return words.join(' ');
}

// Основная функция
export function moneyToWords(amount: number): string {
  const rub = Math.floor(amount);
  const kop = Math.round((amount - rub) * 100);

  // Разбиваем рубли на тройки (миллиарды, миллионы, тысячи, сотни)
  const orders = [
    { value: 1e9, forms: ['милиард', 'миллиарда', 'миллиардов'], gender: 0 as const },
    { value: 1e6, forms: ['миллион', 'миллиона', 'миллионов'], gender: 0 as const },
    { value: 1e3, forms: ['тысяча', 'тысячи', 'тысяч'], gender: 1 as const }
  ];

  let rem = rub;
  const parts: string[] = [];

  for (const order of orders) {
    const cnt = Math.floor(rem / order.value);
    if (cnt) {
      parts.push(`${tripletToWords(cnt, order.gender)} ` + `${morph(cnt, order.forms)}`);
      rem %= order.value;
    }
  }

  if (rem > 0) {
    // есть остаток сотен — выводим, как раньше
    parts.push(`${tripletToWords(rem, 0)} ` + morph(rem, ['рубль', 'рубля', 'рублей']));
  } else {
    // остатка нет — просто добавляем слово "рублей" в нужной форме
    parts.push(morph(rub, ['рубль', 'рубля', 'рублей']));
  }

  // Копейки
  const kopStr = String(kop).padStart(2, '0');
  const kopWord = morph(kop, ['копейка', 'копейки', 'копеек']);

  return `${parts.join(' ')} ${kopStr} ${kopWord}`.trim();
}
