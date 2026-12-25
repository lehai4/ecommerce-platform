import type { ReactNode } from "react";

/** Full page message: not found, error */
const Notice = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <div className="wrap py-24 text-center">
    <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
    <p className="mx-auto mt-3 max-w-md text-lg text-muted">{text}</p>
    <div className="mt-7">{children}</div>
  </div>
);

export const primaryButton =
  "inline-flex h-12 items-center rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-dark";

export default Notice;
