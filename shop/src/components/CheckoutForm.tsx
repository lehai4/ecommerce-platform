"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { placeOrder } from "@/actions/checkout";
import { formatMoney } from "@/lib/format";
import { PROVINCES } from "@/lib/provinces";
import type { Address, Cart, PaymentMethod } from "@/lib/types";
import { Field, Select, TextArea } from "./Field";
import ProductImage from "./ProductImage";
import StateForm, { FormError } from "./StateForm";
import Totals from "./Totals";

const PAYMENTS: Record<PaymentMethod, { title: string; text: string }> = {
  COD: { title: "Trả tiền khi nhận hàng", text: "Trả tiền mặt cho người giao hàng." },
  BANK_TRANSFER: { title: "Chuyển khoản ngân hàng", text: "Quét mã QR sau khi đặt hàng." },
};

const Choice = ({
  name,
  value,
  checked,
  onChange,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) => (
  <label className="flex cursor-pointer gap-3 rounded-2xl border border-line p-4 has-checked:border-ink has-checked:bg-soft has-checked:ring-1 has-checked:ring-ink">
    <input type="radio" {...{ name, value, checked, onChange }} className="mt-1 size-4 shrink-0 accent-ink" />
    <span className="min-w-0 break-words">{children}</span>
  </label>
);

export default function CheckoutForm({
  cart,
  addresses,
  methods,
  signedIn,
  name,
}: {
  cart: Cart;
  addresses: Address[];
  methods: PaymentMethod[];
  signedIn: boolean;
  name: string;
}) {
  const [state, action, pending] = useActionState(placeOrder, {});
  const [address, setAddress] = useState(addresses[0]?.id ?? "");
  const [payment, setPayment] = useState<PaymentMethod>("COD");
  // An address deleted meanwhile is not in the list any more
  const chosen = addresses.some((a) => a.id === address) ? address : "";
  const field = (key: string) => ({ name: key, defaultValue: state.values?.[key], error: state.errors?.[key] });
  return (
    <StateForm
      state={state}
      action={action}
      className="mt-6 grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-14"
    >
      <div className="grid grid-cols-1 gap-10">
        <section>
          <h2 className="mb-4 text-2xl">Giao đến</h2>
          {addresses.length > 0 && (
            <div role="radiogroup" aria-label="Địa chỉ giao hàng" className={`grid gap-3 ${chosen ? "" : "mb-6"}`}>
              {addresses.map((a) => (
                <Choice key={a.id} name="address" value={a.id} checked={chosen === a.id} onChange={() => setAddress(a.id)}>
                  <span className="font-medium">
                    {a.customerName}, {a.phone}
                  </span>
                  <span className="block text-muted">{a.shippingAddress}</span>
                </Choice>
              ))}
              <Choice name="address" value="" checked={!chosen} onChange={() => setAddress("")}>
                <span className="font-medium">Địa chỉ khác</span>
              </Choice>
            </div>
          )}
          {!chosen && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Tên người nhận"
                autoComplete="name"
                maxLength={100}
                {...field("name")}
                defaultValue={state.values?.name ?? name}
              />
              <Field label="Số điện thoại" type="tel" autoComplete="tel" maxLength={20} {...field("phone")} />
              <div className="sm:col-span-2">
                <Field
                  label="Số nhà, tên đường"
                  autoComplete="address-line1"
                  maxLength={150}
                  {...field("street")}
                />
              </div>
              <Field label="Phường, xã" autoComplete="address-level2" maxLength={80} {...field("ward")} />
              <Select
                label="Tỉnh, thành phố"
                autoComplete="address-level1"
                {...field("province")}
                defaultValue={state.values?.province ?? ""}
              >
                <option value="">Chọn tỉnh, thành phố</option>
                {PROVINCES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </Select>
              {signedIn && (
                <label className="flex cursor-pointer items-center gap-3 sm:col-span-2">
                  <input type="checkbox" name="save" defaultChecked className="size-5 accent-ink" />
                  Lưu địa chỉ này cho lần sau
                </label>
              )}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-2xl">Thanh toán</h2>
          <div role="radiogroup" aria-label="Cách thanh toán" className="grid gap-3">
            {methods.map((m) => (
              <Choice key={m} name="payment" value={m} checked={payment === m} onChange={() => setPayment(m)}>
                <span className="font-medium">{PAYMENTS[m].title}</span>
                <span className="block text-muted">{PAYMENTS[m].text}</span>
              </Choice>
            ))}
          </div>
        </section>

        <TextArea label="Ghi chú cho shop (không bắt buộc)" maxLength={500} {...field("note")} />
      </div>

      <section aria-label="Đơn hàng" className="rounded-[22px] bg-soft p-6 lg:sticky lg:top-28">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl">Đơn hàng</h2>
          <Link href="/gio-hang" className="py-1 underline underline-offset-4 hover:no-underline">
            Sửa giỏ hàng
          </Link>
        </div>
        <ul className="my-5 grid gap-4">
          {cart.items.map((i) => (
            <li key={i.productId} className="flex gap-3">
              <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-white">
                <ProductImage url={i.picture} alt="" sizes="64px" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 leading-snug break-words">{i.name}</p>
                <p className="text-sm text-muted">Số lượng: {i.quantity}</p>
              </div>
              <p className="font-medium tabular-nums">{formatMoney(i.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <div className="border-t border-line pt-5">
          <Totals {...cart} />
        </div>
        <input type="hidden" name="total" value={cart.total} />
        <div className="mt-5">
          <FormError>{state.error}</FormError>
        </div>
        <button disabled={pending} className="pill mt-3 h-14 w-full justify-center text-lg">
          {pending ? "Đang đặt hàng…" : "Đặt hàng"}
        </button>
      </section>
    </StateForm>
  );
}
