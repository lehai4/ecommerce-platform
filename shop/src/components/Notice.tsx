import type { ReactNode } from "react";

/** Full page message: not found, error */
const Notice = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <div className="wrap py-24 text-center">
    <h1 className="text-4xl sm:text-5xl">{title}</h1>
    <p className="mx-auto mt-3 max-w-md text-lg text-muted">{text}</p>
    <div className="mt-7">{children}</div>
  </div>
);

export const primaryButton =
  "pill";

export default Notice;
