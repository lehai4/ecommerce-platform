import type { Metadata } from "next";
import AddressBook from "@/components/AddressBook";
import { call, requireSignIn } from "@/lib/session";
import type { Address } from "@/lib/types";

export const metadata: Metadata = { title: "Địa chỉ của tôi", robots: { index: false } };

export default async function AddressesPage() {
  await requireSignIn("/tai-khoan/dia-chi");
  return (
    <>
      <h1 className="mb-5 text-[26px] sm:text-4xl">Địa chỉ của tôi</h1>
      <AddressBook addresses={await call<Address[]>("/address")} />
    </>
  );
}
