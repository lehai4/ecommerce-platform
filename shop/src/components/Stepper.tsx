"use client";

import { useState } from "react";
import { MinusIcon, PlusIcon } from "./icons";

/** Quantity with − and + buttons. A typed number counts when leaving the field. */
export default function Stepper({
  value,
  max,
  onChange,
  label,
  small,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  small?: boolean;
}) {
  const [typed, setTyped] = useState<string | null>(null);
  const commit = () => {
    const n = Math.min(max, Math.max(1, Math.floor(Number(typed))));
    setTyped(null);
    if (typed && n && n !== value) onChange(n);
  };
  const size = small ? "size-10" : "size-12";
  const button = `grid ${size} shrink-0 place-items-center rounded-full hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent`;
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full bg-soft">
      <button type="button" aria-label="Bớt 1" disabled={value <= 1} onClick={() => onChange(value - 1)} className={button}>
        <MinusIcon />
      </button>
      <input
        inputMode="numeric"
        aria-label={label}
        value={typed ?? value}
        onChange={(e) => setTyped(e.target.value.replace(/\D/g, "").slice(0, 3))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          commit();
        }}
        className="w-9 bg-transparent text-center text-base font-medium tabular-nums"
      />
      <button type="button" aria-label="Thêm 1" disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>
        <PlusIcon />
      </button>
    </div>
  );
}
