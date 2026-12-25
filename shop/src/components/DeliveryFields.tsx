import { PROVINCES } from "@/lib/provinces";
import { Field, Select } from "./Field";

/** Receiver and address, read on the server by readDelivery */
export default function DeliveryFields({
  values = {},
  errors = {},
}: {
  values?: Record<string, string>;
  errors?: Record<string, string>;
}) {
  const field = (name: string) => ({ name, defaultValue: values[name], error: errors[name] });
  return (
    <>
      <Field label="Tên người nhận" autoComplete="name" maxLength={100} {...field("name")} />
      <Field label="Số điện thoại" type="tel" autoComplete="tel" maxLength={20} {...field("phone")} />
      <div className="sm:col-span-2">
        <Field label="Số nhà, tên đường" autoComplete="address-line1" maxLength={150} {...field("street")} />
      </div>
      <Field label="Phường, xã" autoComplete="address-level2" maxLength={80} {...field("ward")} />
      <Select label="Tỉnh, thành phố" autoComplete="address-level1" {...field("province")}>
        <option value="">Chọn tỉnh, thành phố</option>
        {PROVINCES.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </Select>
    </>
  );
}
