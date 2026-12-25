"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

/** Each option is the address of the list in that order */
export default function SortSelect({
  value,
  options,
}: {
  value: string;
  options: { label: string; href: string }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <label className="flex items-center gap-2 text-[15px]">
      <span className="hidden text-muted sm:inline">Sắp xếp</span>
      <select
        key={value}
        aria-label="Sắp xếp"
        defaultValue={value}
        disabled={pending}
        onChange={(e) => {
          const href = e.target.value;
          startTransition(() => router.push(href, { scroll: false }));
        }}
        className="h-12 rounded-full border-r-[14px] border-transparent bg-soft pl-4 text-base font-medium disabled:opacity-60"
      >
        {options.map((o) => (
          <option key={o.href} value={o.href}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
