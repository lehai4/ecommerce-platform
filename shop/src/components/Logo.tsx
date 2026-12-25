import Link from "next/link";
import { SHOP } from "@/lib/config";
import { BagIcon } from "./icons";

export default function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight">
      <span className="grid size-9 place-items-center rounded-xl bg-brand text-white">
        <BagIcon />
      </span>
      {SHOP.name}
    </Link>
  );
}
