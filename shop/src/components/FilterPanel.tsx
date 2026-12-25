"use client";

import { type ReactNode, useState } from "react";
import { FilterIcon } from "./icons";

/** Always open next to the products on wide screens, behind a button on phones */
export default function FilterPanel({ active, children }: { active: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="bo-loc"
        onClick={() => setOpen(!open)}
        className="flex h-11 items-center gap-2 rounded-xl border border-line px-4 font-medium lg:hidden"
      >
        <FilterIcon />
        Bộ lọc{active > 0 && ` (${active})`}
      </button>
      <div id="bo-loc" className={`${open ? "mt-4 rounded-2xl bg-surface p-5" : "hidden"} lg:mt-0 lg:block lg:bg-transparent lg:p-0`}>
        {children}
      </div>
    </div>
  );
}
