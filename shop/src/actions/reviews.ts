"use server";

import { refresh, updateTag } from "next/cache";
import { reviewsTag } from "@/lib/api";
import { explain } from "@/lib/errors";
import { call } from "@/lib/session";
import type { FormState } from "./account";

/** Writes a review, or changes the one with this `id` */
export async function saveReview(_: FormState, form: FormData): Promise<FormState> {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const [id, productId] = [text("id"), text("productId")];
  const rating = Number(text("rating"));
  const comment = text("comment").slice(0, 1000);
  if (!(rating >= 1 && rating <= 5)) return { errors: { rating: "Chọn số sao, từ 1 đến 5." } };
  try {
    await (id
      ? call(`/review/${encodeURIComponent(id)}`, { method: "PATCH", body: { rating, comment } })
      : call("/review", { method: "POST", body: { orderId: text("orderId"), productId, rating, comment } }));
  } catch (error) {
    return { error: explain(error) };
  }
  updateTag(reviewsTag(productId));
  refresh();
  return { done: true };
}

export async function deleteReview(id: string, productId: string): Promise<string | undefined> {
  let error: string | undefined;
  try {
    await call(`/review/${encodeURIComponent(id)}`, { method: "DELETE" });
    updateTag(reviewsTag(productId));
  } catch (e) {
    error = explain(e);
  }
  refresh();
  return error;
}
