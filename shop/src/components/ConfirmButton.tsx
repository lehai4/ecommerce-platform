"use client";

import { useState, useTransition } from "react";

const link = "py-2 underline underline-offset-4 hover:no-underline disabled:opacity-50";

/** Text button that asks once more before doing something that cannot be undone */
export default function ConfirmButton({
  label,
  confirm,
  action,
  about,
}: {
  label: string;
  /** Text of the second button */
  confirm: string;
  /** Returns what went wrong, if anything */
  action: () => Promise<string | undefined>;
  /** What it is about, for screen readers */
  about: string;
}) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const run = () =>
    start(async () => {
      setError(await action());
      setAsking(false);
    });
  return (
    <span className="inline-flex flex-wrap items-center gap-x-4">
      {asking ? (
        <>
          <button type="button" autoFocus disabled={pending} onClick={run} className={`${link} font-medium text-low`}>
            {confirm}
          </button>
          <button type="button" disabled={pending} onClick={() => setAsking(false)} className={link}>
            Thôi
          </button>
        </>
      ) : (
        <button type="button" aria-label={`${label} ${about}`} onClick={() => setAsking(true)} className={`${link} text-muted`}>
          {label}
        </button>
      )}
      <span role="status" className="font-medium text-low empty:hidden">
        {error}
      </span>
    </span>
  );
}
