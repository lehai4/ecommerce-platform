"use server";

import { refresh } from "next/cache";
import { readDelivery } from "@/lib/delivery";
import { explain } from "@/lib/errors";
import { call } from "@/lib/session";
import type { FormState } from "./account";

const path = (id: string) => `/address/${encodeURIComponent(id)}`;

/** Adds an address, or changes the one with this `id` */
export async function saveAddress(_: FormState, form: FormData): Promise<FormState> {
  const { values, errors, delivery } = readDelivery(form);
  if (errors) return { errors, values };
  const id = String(form.get("id") ?? "");
  const body = { ...delivery, isDefault: form.get("isDefault") ? true : undefined };
  try {
    await (id ? call(path(id), { method: "PATCH", body }) : call("/address", { method: "POST", body }));
  } catch (error) {
    return { error: explain(error), values };
  }
  refresh();
  return { done: true };
}

async function change(run: () => Promise<unknown>): Promise<string | undefined> {
  let error: string | undefined;
  try {
    await run();
  } catch (e) {
    error = explain(e);
  }
  refresh();
  return error;
}

export async function deleteAddress(id: string) {
  return change(() => call(path(id), { method: "DELETE" }));
}

export async function makeDefault(id: string) {
  return change(() => call(path(id), { method: "PATCH", body: { isDefault: true } }));
}
