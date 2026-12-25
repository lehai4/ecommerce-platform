"use client";

import { startTransition, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import type { FormState } from "@/actions/account";

/** Form that shows its general error and moves to the first wrong field */
export default function StateForm({
  state,
  action,
  children,
  className,
}: {
  state: FormState;
  action: (form: FormData) => void;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.errors) ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);
  // React empties a form after its action, which also undoes the chosen options.
  // Sending it this way keeps everything; "action" still works before scripts load.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => action(form));
  };
  return (
    // The server checks the fields, with messages in Vietnamese
    <form ref={ref} action={action} onSubmit={submit} noValidate className={className}>
      {children}
    </form>
  );
}

export const FormError = ({ children }: { children?: string }) => (
  <p role="alert" className="rounded-xl bg-low/8 px-4 py-3 font-medium text-low empty:hidden">
    {children}
  </p>
);
