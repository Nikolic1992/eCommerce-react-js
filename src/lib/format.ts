import { toAud } from "./currency";

const aud = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "AUD",
});
const egp = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("en-US");
const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "long" });

export const formatAud = (amount: number) => aud.format(amount);
/** Shows an API price (EGP) in Australian dollars. */
export const formatPrice = (price: number) => formatAud(toAud(price));
/** Shows an amount the API records or charges, in its own currency. */
export const formatCharge = (amount: number) => egp.format(amount);
export const formatNumber = (value: number) => number.format(value);
export const formatDate = (iso: string) => date.format(new Date(iso));

export const pluralize = (count: number, one: string, many = `${one}s`) =>
  `${formatNumber(count)} ${count === 1 ? one : many}`;
