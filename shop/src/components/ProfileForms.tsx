"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { changePassword, updateName, type FormState } from "@/actions/account";
import { CheckIcon } from "./icons";
import { Field } from "./Field";
import StateForm, { FormError } from "./StateForm";

type Editing = "name" | "password";

const secondary = "h-12 rounded-full px-5 font-medium hover:bg-white";
const edit =
  "grid h-11 shrink-0 place-items-center rounded-full border border-line px-5 font-medium hover:border-ink";

/** Runs an action of a form, then tells when it succeeded */
function useSaving(action: (state: FormState, form: FormData) => Promise<FormState>, saved: () => void) {
  return useActionState(async (previous: FormState, form: FormData) => {
    const next = await action(previous, form);
    if (next.done) saved();
    return next;
  }, {});
}

const Buttons = ({ pending, label, close }: { pending: boolean; label: string; close: () => void }) => (
  <div className="flex flex-wrap gap-2">
    <button disabled={pending} className="pill">
      {label}
    </button>
    <button type="button" onClick={close} className={secondary}>
      Thôi
    </button>
  </div>
);

type FormProps = { saved: () => void; close: () => void };

function NameForm({ name, saved, close }: FormProps & { name: string }) {
  const [state, action, pending] = useSaving(updateName, saved);
  return (
    <StateForm state={state} action={action} className="grid max-w-md gap-5">
      <FormError>{state.error}</FormError>
      <Field
        label="Họ và tên"
        name="name"
        autoComplete="name"
        autoFocus
        maxLength={100}
        defaultValue={state.values?.name ?? name}
        error={state.errors?.name}
      />
      <Buttons pending={pending} label="Lưu tên" close={close} />
    </StateForm>
  );
}

function PasswordForm({ saved, close }: FormProps) {
  const [state, action, pending] = useSaving(changePassword, saved);
  const [visible, setVisible] = useState(false);
  const type = visible ? "text" : "password";
  return (
    <StateForm state={state} action={action} className="grid max-w-md gap-5">
      <FormError>{state.error}</FormError>
      <Field
        label="Mật khẩu hiện tại"
        name="currentPassword"
        type={type}
        autoComplete="current-password"
        autoFocus
        error={state.errors?.currentPassword}
      />
      <Field
        label="Mật khẩu mới"
        name="password"
        type={type}
        autoComplete="new-password"
        hint="Ít nhất 8 ký tự, có chữ thường và số."
        error={state.errors?.password}
      />
      <label className="flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={visible}
          onChange={(e) => setVisible(e.target.checked)}
          className="size-5 accent-ink"
        />
        Hiện mật khẩu
      </label>
      <Buttons pending={pending} label="Đổi mật khẩu" close={close} />
    </StateForm>
  );
}

const Row = ({ label, children, button }: { label: string; children: ReactNode; button?: ReactNode }) => (
  <div className="flex items-center gap-4 px-5 py-4 sm:px-7 sm:py-5">
    <div className="min-w-0 flex-1 sm:flex sm:items-baseline">
      <p className="shrink-0 text-sm text-muted sm:w-44 sm:text-base">{label}</p>
      <div className="min-w-0 text-lg break-words">{children}</div>
    </div>
    {button}
  </div>
);

/** What the shop knows about the customer. Name and password open a form in place. */
export default function ProfileDetails({
  name,
  email,
  address,
}: {
  name: string;
  email: string;
  /** Default delivery address */
  address?: string;
}) {
  const [editing, setEditing] = useState<Editing>();
  const [message, setMessage] = useState<string>();
  const buttons = useRef<Partial<Record<Editing, HTMLButtonElement | null>>>({});
  const last = useRef<Editing>(undefined);

  // Back to the button that opened the form
  useEffect(() => {
    if (!editing && last.current) buttons.current[last.current]?.focus();
    last.current = editing;
  }, [editing]);

  const open = (which: Editing) => {
    setMessage(undefined);
    setEditing(which);
  };
  const close = () => setEditing(undefined);
  const saved = (text: string) => () => {
    setMessage(text);
    close();
  };
  const openButton = (which: Editing, text: string, about: string) => (
    <button
      type="button"
      ref={(el) => {
        buttons.current[which] = el;
      }}
      aria-label={about}
      onClick={() => open(which)}
      className={edit}
    >
      {text}
    </button>
  );
  const formBox = "bg-soft px-5 py-6 sm:px-7";

  return (
    <>
      <p
        role="status"
        className="mb-4 flex items-center gap-3 rounded-2xl bg-mint px-5 py-3.5 font-medium empty:hidden"
      >
        {message && (
          <>
            <CheckIcon className="shrink-0" strokeWidth={2.5} /> {message}
          </>
        )}
      </p>
      <div className="divide-y divide-line overflow-hidden rounded-[22px] border border-line">
        {editing === "name" ? (
          <div className={formBox}>
            <NameForm name={name} saved={saved("Đã lưu tên mới.")} close={close} />
          </div>
        ) : (
          <Row label="Họ và tên" button={openButton("name", "Sửa", "Sửa họ và tên")}>
            {name || <span className="text-muted">Chưa có</span>}
          </Row>
        )}
        <Row label="Email">{email}</Row>
        {editing === "password" ? (
          <div className={formBox}>
            <PasswordForm
              saved={saved("Đã đổi mật khẩu. Các thiết bị khác sẽ phải đăng nhập lại.")}
              close={close}
            />
          </div>
        ) : (
          <Row label="Mật khẩu" button={openButton("password", "Đổi", "Đổi mật khẩu")}>
            <span aria-hidden className="tracking-widest">
              ••••••••
            </span>
            <span className="sr-only">Đang được ẩn</span>
          </Row>
        )}
        <Row
          label="Địa chỉ giao hàng"
          button={
            <Link
              href="/tai-khoan/dia-chi"
              aria-label={address ? "Sửa địa chỉ giao hàng" : "Thêm địa chỉ giao hàng"}
              className={edit}
            >
              {address ? "Sửa" : "Thêm"}
            </Link>
          }
        >
          {address || <span className="text-muted">Chưa có</span>}
        </Row>
      </div>
    </>
  );
}
