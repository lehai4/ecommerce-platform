"use client";

import { useLinkStatus } from "next/link";

/** Covers its link with a soft pulse while the next page is loading */
export default function LinkPending() {
  const { pending } = useLinkStatus();
  return pending ? <span aria-hidden className="absolute inset-0 z-10 animate-pulse bg-white/60" /> : null;
}
