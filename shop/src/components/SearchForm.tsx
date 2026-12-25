"use client";

import Form from "next/form";
import { useSearchParams } from "next/navigation";
import { SearchIcon } from "./icons";

export default function SearchForm() {
  const q = useSearchParams().get("q") ?? "";
  return (
    <Form action="/san-pham" role="search" className="relative">
      <input
        // Shows the new text when the address changes (back button, links)
        key={q}
        type="search"
        name="q"
        defaultValue={q}
        maxLength={100}
        placeholder="Tìm kiếm"
        aria-label="Tìm sản phẩm"
        enterKeyHint="search"
        className="h-12 w-full rounded-full bg-soft [&::-webkit-search-cancel-button]:hidden pr-11 pl-4 sm:pr-12 sm:pl-5 text-base placeholder:text-muted"
      />
      <button aria-label="Tìm" className="absolute top-1 right-1 grid size-10 place-items-center rounded-full hover:bg-white">
        <SearchIcon strokeWidth={2.2} />
      </button>
    </Form>
  );
}
