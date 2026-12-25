"use client";

import { useActionState } from "react";
import { changePassword, updateName } from "@/actions/account";
import { Field } from "./Field";
import StateForm, { FormError } from "./StateForm";

const Done = ({ children }: { children: string }) => (
  <p role="status" className="font-medium text-ok">
    {children}
  </p>
);

export function NameForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState(updateName, {});
  return (
    <StateForm state={state} action={action} className="mt-5 grid gap-5">
      <FormError>{state.error}</FormError>
      <Field
        label="Họ và tên"
        name="name"
        autoComplete="name"
        maxLength={100}
        defaultValue={state.values?.name ?? name}
        error={state.errors?.name}
      />
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={pending} className="pill">
          Lưu
        </button>
        {!pending && state.done && <Done>Đã lưu tên mới.</Done>}
      </div>
    </StateForm>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    // A new form after each change, so the passwords do not stay on the page
    <StateForm key={state.changed} state={state} action={action} className="mt-5 grid gap-5">
      <FormError>{state.error}</FormError>
      <Field
        label="Mật khẩu hiện tại"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        error={state.errors?.currentPassword}
      />
      <Field
        label="Mật khẩu mới"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="Ít nhất 8 ký tự, có chữ thường và số."
        error={state.errors?.password}
      />
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={pending} className="pill">
          Đổi mật khẩu
        </button>
        {!pending && state.done && <Done>Đã đổi. Các thiết bị khác sẽ phải đăng nhập lại.</Done>}
      </div>
    </StateForm>
  );
}
