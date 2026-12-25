"use client";

import { useActionState, useState } from "react";
import { cancelOrder } from "@/actions/orders";
import { Field } from "./Field";
import StateForm, { FormError } from "./StateForm";

export default function CancelOrder({ id, token, pending: canCancel }: { id: string; token?: string; pending: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action, sending] = useActionState(cancelOrder, {});
  // Confirmed while this page was open: say why the button is gone
  if (!canCancel) return state.error ? <FormError>{state.error}</FormError> : null;
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="justify-self-start py-2 text-muted underline underline-offset-4 hover:text-ink"
      >
        Hủy đơn hàng
      </button>
    );
  }
  return (
    <StateForm state={state} action={action} className="grid gap-4 rounded-[22px] bg-soft p-6">
      <h2 className="text-2xl">Hủy đơn hàng này?</h2>
      <FormError>{state.error}</FormError>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="token" value={token ?? ""} />
      <Field label="Lý do (không bắt buộc)" name="note" maxLength={500} autoFocus />
      <div className="flex flex-wrap gap-3">
        <button disabled={sending} className="pill">
          Hủy đơn hàng
        </button>
        <button type="button" onClick={() => setOpen(false)} className="h-12 rounded-full px-5 font-medium hover:bg-white">
          Giữ đơn
        </button>
      </div>
    </StateForm>
  );
}
