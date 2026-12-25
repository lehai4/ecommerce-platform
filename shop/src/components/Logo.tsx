import Link from "next/link";
import { SHOP } from "@/lib/config";

export default function Logo() {
  return (
    <Link href="/" className="shrink-0 text-xl font-bold tracking-tight sm:text-[26px]">
      {SHOP.name}
    </Link>
  );
}
