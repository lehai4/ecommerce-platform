"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS, CART, REFRESH, tokenCookies, type Tokens } from "@/lib/cookies";
import { explain } from "@/lib/errors";
import { ApiError, call, getUser, safePath } from "@/lib/session";

export type FormState = {
  /** About the whole form */
  error?: string;
  /** Per field */
  errors?: Record<string, string>;
  /** What was filled in, to show it again. Never passwords. */
  values?: Record<string, string>;
  done?: boolean;
  /** Different after every success */
  changed?: number;
};

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

const EMAIL = /^\S+@\S+\.\S+$/;
const emailError = (email: string) => (EMAIL.test(email) ? undefined : "Nhập email, ví dụ ten@gmail.com.");
/** Same rules as the API */
const passwordError = (password: string) =>
  password.length >= 8 && /[a-z]/.test(password) && /\d/.test(password)
    ? undefined
    : "Cần ít nhất 8 ký tự, có chữ thường và số.";

const nameError = (name: string) =>
  name && name.length <= 100 ? undefined : "Nhập tên của bạn, tối đa 100 ký tự.";

const failed = (errors: Record<string, string | undefined>) => {
  const list = Object.entries(errors).filter((e): e is [string, string] => !!e[1]);
  return list.length ? Object.fromEntries(list) : undefined;
};

async function signIn(email: string, password: string) {
  const jar = await cookies();
  const tokens = await call<Tokens>("/login", { method: "POST", body: { email, password } });
  for (const c of tokenCookies(tokens)) jar.set(c);

  const guestToken = jar.get(CART)?.value;
  if (!guestToken) return;
  try {
    await call("/cart/merge", { method: "POST", body: { guestToken } });
    jar.delete(CART);
  } catch (error) {
    // Signed in all the same; the guest cart comes back after signing out
    console.error(error);
  }
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email");
  const password = String(form.get("password") ?? "");
  const values = { email };
  const errors = failed({
    email: emailError(email),
    password: password ? undefined : "Nhập mật khẩu.",
  });
  if (errors) return { errors, values };
  try {
    await signIn(email, password);
  } catch (error) {
    return { error: explain(error), values };
  }
  redirect(safePath(form.get("next")));
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const name = text(form, "name");
  const email = text(form, "email");
  const password = String(form.get("password") ?? "");
  const values = { name, email };
  const errors = failed({
    name: nameError(name),
    email: emailError(email),
    password: passwordError(password),
  });
  if (errors) return { errors, values };
  try {
    await call("/user", { method: "POST", body: { name, email, password } });
    await signIn(email, password);
  } catch (error) {
    return error instanceof ApiError && /e-?mail/i.test(error.message)
      ? { errors: { email: explain(error) }, values }
      : { error: explain(error), values };
  }
  redirect(safePath(form.get("next")));
}

export async function logout() {
  const jar = await cookies();
  const refreshToken = jar.get(REFRESH)?.value;
  // The cookies go in any case
  if (refreshToken) await call("/logout", { method: "POST", body: { refreshToken } }).catch(console.error);
  jar.delete(ACCESS);
  jar.delete(REFRESH);
  redirect("/");
}

export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email");
  const values = { email };
  const errors = failed({ email: emailError(email) });
  if (errors) return { errors, values };
  try {
    await call("/password/forgot", { method: "POST", body: { email } });
  } catch (error) {
    return { error: explain(error), values };
  }
  return { done: true, values };
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "");
  const errors = failed({ password: passwordError(password) });
  if (errors) return { errors };
  try {
    await call("/password/reset", { method: "POST", body: { token: text(form, "token"), password } });
  } catch (error) {
    return { error: explain(error) };
  }
  return { done: true };
}

export async function updateName(_: FormState, form: FormData): Promise<FormState> {
  const name = text(form, "name");
  const values = { name };
  const errors = failed({ name: nameError(name) });
  if (errors) return { errors, values };
  try {
    await call("/user", { method: "PATCH", body: { name } });
  } catch (error) {
    return { error: explain(error), values };
  }
  refresh();
  return { done: true, values };
}

/** Changes the password and signs out all other devices */
export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const currentPassword = String(form.get("currentPassword") ?? "");
  const password = String(form.get("password") ?? "");
  const errors = failed({
    currentPassword: currentPassword ? undefined : "Nhập mật khẩu hiện tại.",
    password: passwordError(password),
  });
  if (errors) return { errors };
  try {
    const { email } = await getUser();
    await call("/user", { method: "PATCH", body: { currentPassword, password } });
    await call("/logoutAll", { method: "POST" });
    await signIn(email, password);
  } catch (error) {
    return error instanceof ApiError && /current password/i.test(error.message)
      ? { errors: { currentPassword: explain(error) } }
      : { error: explain(error) };
  }
  return { done: true, changed: Date.now() };
}
