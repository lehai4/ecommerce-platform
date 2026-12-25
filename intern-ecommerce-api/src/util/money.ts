import currency from 'currency.js';

type Amount = string | number | { toString(): string };

/** Amounts are whole VND: every calculation is rounded to 1 dong */
export const vnd = (value: Amount | null | undefined): currency =>
  currency(Number(value ?? 0), { precision: 0 });

/** Price after the discount */
export const discounted = (basePrice: Amount, discountPercentage?: number): number =>
  vnd(basePrice).multiply((100 - (discountPercentage || 0)) / 100).value;
