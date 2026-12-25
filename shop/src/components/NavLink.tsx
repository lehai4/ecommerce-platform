"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

/** Header link, marked while one of its pages is open */
export default function NavLink({ hrefs, children }: { hrefs: string[]; children: ReactNode }) {
  const path = usePathname();
  const onSale = useSearchParams().has("giam-gia");
  // The list of discounted products has its own link
  const active = path === "/san-pham" ? hrefs[0].startsWith(path) && hrefs[0].includes("giam-gia") === onSale : hrefs.includes(path);
  return (
    <Link
      href={hrefs[0]}
      aria-current={active ? "page" : undefined}
      className={`block rounded-full px-3.5 py-2 ${active ? "bg-ink text-white" : "hover:bg-soft"}`}
    >
      {children}
    </Link>
  );
}
