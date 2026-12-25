"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Header link, marked while one of its pages is open */
export default function NavLink({ hrefs, children }: { hrefs: string[]; children: ReactNode }) {
  const active = hrefs.includes(usePathname());
  return (
    <Link
      href={hrefs[0]}
      aria-current={active ? "page" : undefined}
      className={`block border-b-2 py-2.5 hover:text-brand ${active ? "border-brand text-brand" : "border-transparent text-muted"}`}
    >
      {children}
    </Link>
  );
}
