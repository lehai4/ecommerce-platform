"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CART, CART_OPTIONS } from "@/lib/cookies";
import { explain } from "@/lib/errors";
import { call } from "@/lib/session";
import type { Cart } from "@/lib/types";

/** `added` changes every time, so the message is shown again */
export type AddState = { error?: string; added?: number };

async function add(productId: string, quantity: number) {
  const cart = await call<Cart>("/cart/items", { method: "POST", body: { productId, quantity } });
  // Guests get a new cart with the first product
  if (cart.token) (await cookies()).set(CART, cart.token, CART_OPTIONS);
}

export async function addToCart(_: AddState, form: FormData): Promise<AddState> {
  try {
    await add(String(form.get("productId")), Number(form.get("quantity")));
  } catch (error) {
    return { error: explain(error) };
  }
  refresh();
  if (form.get("next") === "checkout") redirect("/thanh-toan");
  return { added: Date.now() };
}

/** 0 removes the product. Returns what went wrong, if anything. */
export async function setQuantity(productId: string, quantity: number): Promise<string | undefined> {
  let error: string | undefined;
  try {
    const path = `/cart/items/${encodeURIComponent(productId)}`;
    await (quantity > 0
      ? call(path, { method: "PATCH", body: { quantity } })
      : call(path, { method: "DELETE" }));
  } catch (e) {
    error = explain(e);
  }
  // Also after an error: the stock shown is probably out of date
  refresh();
  return error;
}

/** Puts a removed product back. Returns what went wrong, if anything. */
export async function restoreItem(productId: string, quantity: number): Promise<string | undefined> {
  let error: string | undefined;
  try {
    await add(productId, quantity);
  } catch (e) {
    error = explain(e);
  }
  refresh();
  return error;
}
