"use client";

import Form from "next/form";
import { useState } from "react";

const digits = (value: string) => value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 11);
const dotted = (value: string) => value.replace(/\B(?=(\d{3})+$)/g, ".");

function PriceInput({ name, label, initial }: { name: string; label: string; initial?: number }) {
  const [value, setValue] = useState(initial ? String(initial) : "");
  return (
    <label className="min-w-0 flex-1">
      <span className="text-sm text-muted">{label}</span>
      <input
        inputMode="numeric"
        value={dotted(value)}
        onChange={(e) => setValue(digits(e.target.value))}
        placeholder="0"
        className="mt-1 h-11 w-full rounded-xl border border-[#b9b2aa] bg-white px-3 text-base"
      />
      {/* The address gets plain digits, and nothing when empty */}
      {value && <input type="hidden" name={name} value={value} />}
    </label>
  );
}

export default function PriceForm({
  action,
  keep,
  min,
  max,
}: {
  action: string;
  /** The other choices, so they are not lost */
  keep: [string, string][];
  min?: number;
  max?: number;
}) {
  return (
    <Form action={action} className="mt-3">
      {keep.map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div className="flex gap-2">
        <PriceInput name="gia-tu" label="Từ (₫)" initial={min} />
        <PriceInput name="gia-den" label="Đến (₫)" initial={max} />
      </div>
      <button className="mt-2 h-11 w-full rounded-full border-2 border-ink font-medium hover:bg-ink hover:text-white">
        Lọc theo giá
      </button>
    </Form>
  );
}
