import "server-only";
import { PROVINCES } from "./provinces";

const PHONE = /^(0|\+84)\d{9,10}$/;
const FIELDS = ["name", "phone", "street", "ward", "province"] as const;

/** Reads the fields of DeliveryFields. Without errors, `delivery` can be sent to the API. */
export function readDelivery(form: FormData) {
  const values = Object.fromEntries(FIELDS.map((f) => [f, String(form.get(f) ?? "").trim()])) as Record<
    (typeof FIELDS)[number],
    string
  >;
  const phone = values.phone.replace(/[\s.\-()]/g, "");
  const errors: Record<string, string> = {};
  if (!values.name || values.name.length > 100) errors.name = "Nhập tên người nhận, tối đa 100 ký tự.";
  if (!PHONE.test(phone)) errors.phone = "Nhập số điện thoại, ví dụ 0901 234 567.";
  if (!values.street || values.street.length > 150) errors.street = "Nhập số nhà và tên đường, tối đa 150 ký tự.";
  if (!values.ward || values.ward.length > 80) errors.ward = "Nhập phường hoặc xã, tối đa 80 ký tự.";
  if (!PROVINCES.includes(values.province)) errors.province = "Chọn tỉnh hoặc thành phố.";
  return {
    values,
    errors: Object.keys(errors).length ? errors : undefined,
    delivery: {
      customerName: values.name,
      phone,
      shippingAddress: [values.street, values.ward, values.province].join(", "),
    },
  };
}
