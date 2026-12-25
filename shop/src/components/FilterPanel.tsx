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
        className="flex h-12 items-center gap-2 rounded-full bg-soft px-4 font-medium lg:hidden"
      >
        <FilterIcon />
        Bộ lọc{active > 0 && ` (${active})`}
      </button>
      <div id="bo-loc" className={`${open ? "mt-3 rounded-[22px] bg-soft p-5" : "hidden"} lg:mt-0 lg:block lg:bg-transparent lg:p-0`}>
        {children}
      </div>
    </div>
  );
}
