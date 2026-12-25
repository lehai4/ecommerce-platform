"use client";

import Link from "next/link";
import { useActionState, useSyncExternalStore } from "react";
import { forgotPassword, login, register, resetPassword } from "@/actions/account";
import { Field } from "./Field";
import StateForm, { FormError } from "./StateForm";

const link = "font-medium underline underline-offset-4 hover:no-underline";
const button = "pill h-14 w-full justify-center text-lg";
const PASSWORD_HINT = "Ít nhất 8 ký tự, có chữ thường và số.";

const withNext = (path: string, next: string) => (next === "/" ? path : `${path}?tiep=${encodeURIComponent(next)}`);

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, {});
  return (
    <StateForm state={state} action={action} className="grid gap-5">
      <FormError>{state.error}</FormError>
      <input type="hidden" name="next" value={next} />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />
      <Field
        label="Mật khẩu"
        name="password"
        type="password"
        autoComplete="current-password"
        error={state.errors?.password}
      />
      <button disabled={pending} className={button}>
        Đăng nhập
      </button>
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-2">
        <Link href={withNext("/dang-ky", next)} className={link}>
          Tạo tài khoản mới
        </Link>
        <Link href="/quen-mat-khau" className={link}>
          Quên mật khẩu
        </Link>
      </div>
    </StateForm>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(register, {});
  return (
    <StateForm state={state} action={action} className="grid gap-5">
      <FormError>{state.error}</FormError>
      <input type="hidden" name="next" value={next} />
      <Field
        label="Họ và tên"
        name="name"
        autoComplete="name"
        maxLength={100}
        defaultValue={state.values?.name}
        error={state.errors?.name}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />
      <Field
        label="Mật khẩu"
        name="password"
        type="password"
        autoComplete="new-password"
        hint={PASSWORD_HINT}
        error={state.errors?.password}
      />
      <button disabled={pending} className={button}>
        Tạo tài khoản
      </button>
      <p>
        Đã có tài khoản?{" "}
        <Link href={withNext("/dang-nhap", next)} className={link}>
          Đăng nhập
        </Link>
      </p>
    </StateForm>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPassword, {});
  if (state.done) {
    return (
      <div role="status" className="grid gap-3 text-lg">
        <p>
          Nếu <strong className="font-semibold break-all">{state.values?.email}</strong> đã có tài khoản, bạn sẽ nhận
          được email kèm đường dẫn để chọn mật khẩu mới. Đường dẫn dùng được trong 60 phút.
        </p>
        <p className="text-muted">Chưa thấy email? Bạn xem thử trong thư rác nhé.</p>
      </div>
    );
  }
  return (
    <StateForm state={state} action={action} className="grid gap-5">
      <FormError>{state.error}</FormError>
      <Field
        label="Email của tài khoản"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        error={state.errors?.email}
      />
      <button disabled={pending} className={button}>
        Gửi đường dẫn
      </button>
      <p>
        <Link href="/dang-nhap" className={link}>
          Quay lại đăng nhập
        </Link>
      </p>
    </StateForm>
  );
}

/** The token is after "#", a part of the address that only the browser sees */
const useToken = () =>
  useSyncExternalStore(
    (changed) => {
      window.addEventListener("hashchange", changed);
      return () => window.removeEventListener("hashchange", changed);
    },
    () => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "",
    () => null,
  );

export function ResetPasswordForm() {
  const token = useToken();
  const [state, action, pending] = useActionState(resetPassword, {});
  if (state.done) {
    return (
      <div role="status" className="grid gap-5 text-lg">
        <p>Mật khẩu đã được đổi. Các thiết bị khác đã được đăng xuất.</p>
        <Link href="/dang-nhap" className={button}>
          Đăng nhập
        </Link>
      </div>
    );
  }
  if (token === "") {
    return (
      <div className="grid gap-5 text-lg">
        <p>Đường dẫn này thiếu mã xác nhận. Bạn mở lại từ email, hoặc yêu cầu đường dẫn mới.</p>
        <Link href="/quen-mat-khau" className={button}>
          Yêu cầu đường dẫn mới
        </Link>
      </div>
    );
  }
  return (
    <StateForm state={state} action={action} className="grid gap-5">
      <FormError>{state.error}</FormError>
      <input type="hidden" name="token" value={token ?? ""} />
      <Field
        label="Mật khẩu mới"
        name="password"
        type="password"
        autoComplete="new-password"
        hint={PASSWORD_HINT}
        error={state.errors?.password}
      />
      <button disabled={pending || !token} className={button}>
        Đổi mật khẩu
      </button>
      {state.error && (
        <p>
          <Link href="/quen-mat-khau" className={link}>
            Yêu cầu đường dẫn mới
          </Link>
        </p>
      )}
    </StateForm>
  );
}
