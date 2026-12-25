import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ACCESS, CART } from "./cookies";
import type { Cart, User } from "./types";

const API_URL = process.env.API_URL || "http://localhost:8070";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type Options = { method?: string; body?: unknown; headers?: Record<string, string> };

/** Calls the API for the current visitor. Throws an ApiError when it refuses. */
export async function call<T>(path: string, { method = "GET", body, headers }: Options = {}): Promise<T> {
  const jar = await cookies();
  const access = jar.get(ACCESS)?.value;
  const cart = jar.get(CART)?.value;
  const res = await fetch(new URL(path, API_URL), {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(access ? { Authorization: `Bearer ${access}` } : cart && { "X-Cart-Token": cart }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : undefined;
  if (!res.ok) throw new ApiError(res.status, [data?.message].flat().join(", "));
  return data;
}

export const isSignedIn = async () => (await cookies()).has(ACCESS);

/** Sends visitors without an account to the sign in page, and back afterwards */
export async function requireSignIn(path: string) {
  if (!(await isSignedIn())) redirect(`/dang-nhap?tiep=${encodeURIComponent(path)}`);
}

/** The signed-in customer. Read once per request. */
export const getUser = cache(() => call<User>("/user"));

const EMPTY: Cart = {
  token: null,
  items: [],
  itemCount: 0,
  subtotal: 0,
  discountTotal: 0,
  total: 0,
  canCheckout: false,
};

/** Read once per request: the header and the page both show it */
export const getCart = cache(async (): Promise<Cart> => {
  const jar = await cookies();
  return jar.has(ACCESS) || jar.has(CART) ? call<Cart>("/cart") : EMPTY;
});

/** Page inside the shop to open next. Anything else could lead to another site. */
export const safePath = (value: unknown) =>
  typeof value === "string" && /^\/(?![/\\])[^\\\u0000-\u001f]*$/.test(value) ? value : "/";
