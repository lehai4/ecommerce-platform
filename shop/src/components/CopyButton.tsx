"use client";

import { useState } from "react";

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Not allowed by the browser: the text can still be selected
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Chép ${label}`}
      className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium hover:bg-line"
    >
      <span aria-live="polite">{copied ? "Đã chép" : "Chép"}</span>
    </button>
  );
}
