"use client";

import Form from "next/form";
import { useSearchParams } from "next/navigation";
import { SearchIcon } from "./icons";

export default function SearchForm() {
  const q = useSearchParams().get("q") ?? "";
  return (
    <Form action="/san-pham" role="search" className="relative w-full">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
      <input
        // Shows the new text when the address changes (back button, links)
        key={q}
        type="search"
        name="q"
        defaultValue={q}
        maxLength={100}
        placeholder="Tìm sản phẩm"
        aria-label="Tìm sản phẩm"
        enterKeyHint="search"
        className="h-11 w-full rounded-full border border-line bg-surface pr-4 pl-11 text-base placeholder:text-muted focus:border-brand focus:bg-white focus:outline-none"
      />
    </Form>
  );
}
