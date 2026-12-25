"use client";

import { useActionState, useState, useTransition } from "react";
import type { FormState } from "@/actions/account";
import { deleteAddress, makeDefault, saveAddress } from "@/actions/addresses";
import { splitAddress } from "@/lib/provinces";
import type { Address } from "@/lib/types";
import ConfirmButton from "./ConfirmButton";
import DeliveryFields from "./DeliveryFields";
import StateForm, { FormError } from "./StateForm";

const link = "py-2 underline underline-offset-4 hover:no-underline disabled:opacity-50";

function AddressForm({ address, canChoose, close }: { address?: Address; canChoose: boolean; close: () => void }) {
  const [state, action, pending] = useActionState(async (previous: FormState, form: FormData) => {
    const next = await saveAddress(previous, form);
    if (next.done) close();
    return next;
  }, {});
  const saved = address && {
    name: address.customerName,
    phone: address.phone,
    ...splitAddress(address.shippingAddress),
  };
  return (
    <StateForm state={state} action={action} className="grid max-w-3xl gap-5 rounded-[22px] bg-soft p-5 sm:grid-cols-2 sm:p-8">
      <h2 className="text-2xl sm:col-span-2">{address ? "Sửa địa chỉ" : "Thêm địa chỉ"}</h2>
      <div className="empty:hidden sm:col-span-2">{state.error && <FormError>{state.error}</FormError>}</div>
      <input type="hidden" name="id" value={address?.id ?? ""} />
      <DeliveryFields values={state.values ?? saved} errors={state.errors} />
      {canChoose && (
        <label className="flex cursor-pointer items-center gap-3 sm:col-span-2">
          <input type="checkbox" name="isDefault" className="size-5 accent-ink" />
          Dùng làm địa chỉ mặc định
        </label>
      )}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button disabled={pending} className="pill">
          Lưu địa chỉ
        </button>
        <button type="button" onClick={close} className="h-12 rounded-full px-5 font-medium hover:bg-white">
          Thôi
        </button>
      </div>
    </StateForm>
  );
}

function DefaultButton({ address }: { address: Address }) {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <>
      <button
        type="button"
        disabled={pending}
        aria-label={`Đặt làm mặc định: ${address.shippingAddress}`}
        onClick={() => start(async () => setError(await makeDefault(address.id)))}
        className={link}
      >
        Đặt làm mặc định
      </button>
      <span role="status" className="font-medium text-low empty:hidden">
        {error}
      </span>
    </>
  );
}

export default function AddressBook({ addresses }: { addresses: Address[] }) {
  /** Id of the address being edited, or "new" */
  const [open, setOpen] = useState<string>();
  const close = () => setOpen(undefined);
  const editing = addresses.find((a) => a.id === open);
  if (editing || open === "new") {
    return (
      <AddressForm
        key={open}
        address={editing}
        // The first address is always the default
        canChoose={addresses.length > 0 && !editing?.isDefault}
        close={close}
      />
    );
  }
  return (
    <>
      {addresses.length === 0 && (
        <p className="text-lg text-muted">Bạn chưa lưu địa chỉ nào. Thêm một địa chỉ để đặt hàng nhanh hơn.</p>
      )}
      <ul className="grid gap-4 empty:hidden md:grid-cols-2">
        {addresses.map((a) => (
          <li key={a.id} className="flex flex-col rounded-[22px] border border-line p-5 sm:p-6">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="min-w-0 text-lg font-medium break-words">{a.customerName}</span>
              {a.isDefault && <span className="rounded-full bg-lime px-3 py-1 text-sm font-medium">Mặc định</span>}
            </p>
            <p className="mt-1">{a.phone}</p>
            <p className="mb-2 break-words text-muted">{a.shippingAddress}</p>
            <div className="mt-auto flex flex-wrap items-center gap-x-5">
              <button type="button" onClick={() => setOpen(a.id)} aria-label={`Sửa ${a.shippingAddress}`} className={link}>
                Sửa
              </button>
              {!a.isDefault && <DefaultButton address={a} />}
              <ConfirmButton
                label="Xóa"
                confirm="Xóa địa chỉ"
                about={a.shippingAddress}
                action={() => deleteAddress(a.id)}
              />
            </div>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setOpen("new")} className="pill mt-6">
        Thêm địa chỉ
      </button>
    </>
  );
}
