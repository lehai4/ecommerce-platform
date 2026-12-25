import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/AccountForms";
import FormPage from "@/components/FormPage";
import { isSignedIn, safePath } from "@/lib/session";

export const metadata: Metadata = { title: "Tạo tài khoản", robots: { index: false } };

export default async function RegisterPage({ searchParams }: PageProps<"/dang-ky">) {
  const next = safePath((await searchParams).tiep);
  if (await isSignedIn()) redirect(next);
  return (
    <FormPage
      title="Tạo tài khoản"
      text="Lưu địa chỉ cho lần sau và xem lại đơn hàng bất cứ lúc nào."
      color="bg-lilac"
    >
      <RegisterForm next={next} />
    </FormPage>
  );
}
