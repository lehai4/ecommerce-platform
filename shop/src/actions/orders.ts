"use server";

import { refresh } from "next/cache";
import { explain } from "@/lib/errors";
import { call } from "@/lib/session";
import type { FormState } from "./account";

/** Cancels an order that the shop has not confirmed yet */
export async function cancelOrder(_: FormState, form: FormData): Promise<FormState> {
  const id = encodeURIComponent(String(form.get("id")));
  const token = String(form.get("token") ?? "");
  const note = String(form.get("note") ?? "").trim().slice(0, 500) || undefined;
  let state: FormState = { done: true };
  try {
    await (token
      ? call(`/order/guest/${id}/cancel`, { method: "PATCH", body: { note }, headers: { "X-Order-Token": token } })
      : call(`/order/${id}/cancel`, { method: "PATCH", body: { note } }));
  } catch (error) {
    state = { error: explain(error) };
  }
  // Also after an error: the shop may have just confirmed the order
  refresh();
  return state;
}
