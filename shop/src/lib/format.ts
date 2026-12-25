const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const number = new Intl.NumberFormat("vi-VN");
const date = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

const time = new Intl.DateTimeFormat("vi-VN", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Ho_Chi_Minh",
});

export const formatMoney = (value: string | number) => money.format(Number(value));
export const formatNumber = (value: number) => number.format(value);
export const formatRating = (value: number) => value.toFixed(1).replace(".", ",");
export const formatDate = (value: string) => date.format(new Date(value));
/** For example "17:11, 25/12/2026" */
export const formatDateTime = (value: string) => `${time.format(new Date(value))}, ${formatDate(value)}`;
