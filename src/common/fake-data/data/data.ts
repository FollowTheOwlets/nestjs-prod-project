import { fakerRU as faker } from '@faker-js/faker';

// безопасный мод по строке (для длинных чисел)
function modBy(numStr: string, m: number): number {
  let r = 0;
  for (const ch of numStr) r = (r * 10 + (ch.charCodeAt(0) - 48)) % m;
  return r;
}

// ИНН ЮЛ (10 цифр) с контрольной
export function genINN10(): string {
  const base = faker.string.numeric({ allowLeadingZeros: true, length: 9 }).split('').map(Number);
  const w = [2, 4, 10, 3, 5, 9, 4, 6, 8];
  const k = (base.reduce((s, d, i) => s + d * w[i], 0) % 11) % 10;
  return base.join('') + String(k);
}

// ИНН ЮЛ (12 цифр) с контрольной
export function genINN12(): string {
  const base = faker.string.numeric({ allowLeadingZeros: true, length: 11 }).split('').map(Number);
  const w = [2, 4, 10, 3, 5, 9, 4, 6, 8, 4, 5];
  const k = (base.reduce((s, d, i) => s + d * w[i], 0) % 11) % 10;
  return base.join('') + String(k);
}

// КПП (9 цифр)
export const genKPP = () => faker.string.numeric({ allowLeadingZeros: true, length: 9 });

// ОГРН (13 цифр) с контрольной
export function genOGRN13(): string {
  const base = faker.string.numeric({ allowLeadingZeros: true, length: 12 });
  const k = modBy(base, 11) % 10;
  return base + String(k);
}

// ОГРНИП (15 цифр): контрольная = (число из первых 14 цифр % 13) % 10
export function genOGRNIP15(): string {
  // у ИП обычно первый знак '3' (тип записи), остальное — цифры
  const base14 = '3' + faker.string.numeric({ allowLeadingZeros: true, length: 13 });
  const k = modBy(base14, 13) % 10;
  return base14 + String(k);
}

// БИК (9 цифр) — начинаем с "04", остальное — цифры
export const genBIK = () => '04' + faker.string.numeric({ allowLeadingZeros: true, length: 7 });

// Р/с и К/с (20 цифр)
export const genAccount20 = () => faker.string.numeric({ allowLeadingZeros: true, length: 20 });

// Юр. адрес
export function genLegalAddress(): string {
  const postcode = faker.location.zipCode();
  const city = faker.location.city();
  const street = faker.location.street();
  const building = faker.number.int({ min: 1, max: 250 });
  return `${postcode}, г. ${city}, ул. ${street}, д. ${building}`;
}

// Должность и ФИО
export const genSignerPosition = () => faker.person.jobTitle(); // «Генеральный директор», «Руководитель проектов» и т.п.
export const genSignerFio = () =>
  `${faker.person.lastName()} ${faker.person.firstName()} ${faker.person.middleName()}`;

// Основание действий
export function genActingOn(): string {
  return faker.helpers.arrayElement([
    'Устав',
    `Доверенность №${faker.string.alphanumeric({ length: 6, casing: 'upper' })} от ${faker.date
      .past({ years: 2 })
      .toISOString()
      .slice(0, 10)}`
  ]);
}

// Название банка
export const genBankName = () => faker.company.name();

const PHONE_EXAMPLE = faker.phone.number({ style: 'international' }).slice(1);
const FIRST_NAME_EXAMPLE = faker.person.firstName('male');
const MIDDLE_NAME_EXAMPLE = faker.person.middleName('male');
const LAST_NAME_EXAMPLE = faker.person.lastName('male');
const UL_FULLNAME = faker.company.name();
const IP_FULLNAME = `ИП ${faker.person.lastName('male')} ${faker.person.firstName('male')} ${faker.person.middleName('male')}`;
const RETAIL_POINT = '129523';
const LOYALTY_PROGRAM = 'st-web';
const UL_INN = genINN10();
const IP_INN = genINN12();
const UL_KPP = genKPP();
const UL_OGRN = genOGRN13();
const IP_OGRNIP = genOGRNIP15();
const UL_LEGAL_ADRESS = genLegalAddress();
const UL_SIGNER_POSITION = genSignerPosition();
const UL_SIGNER_FIO = genSignerFio();
const UL_ACTING_ON = genActingOn();
const UL_SETTLEMENT_ACCOUNT = genAccount20();
const UL_BANK_BIK = genBIK();
const UL_BANK_NAME = genBankName();
const UL_CORRESPONDENT_ACCOUNT = genAccount20();

export const examples = {
  PHONE_EXAMPLE,
  FIRST_NAME_EXAMPLE,
  MIDDLE_NAME_EXAMPLE,
  LAST_NAME_EXAMPLE,
  UL_FULLNAME,
  IP_FULLNAME,
  UL_INN,
  IP_INN,
  UL_KPP,
  UL_OGRN,
  IP_OGRNIP,
  UL_LEGAL_ADRESS,
  UL_SIGNER_POSITION,
  UL_SIGNER_FIO,
  UL_ACTING_ON,
  UL_SETTLEMENT_ACCOUNT,
  UL_BANK_BIK,
  UL_BANK_NAME,
  UL_CORRESPONDENT_ACCOUNT,
  RETAIL_POINT,
  LOYALTY_PROGRAM
};
