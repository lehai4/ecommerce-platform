import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AccountForms";
import FormPage from "@/components/FormPage";
import { isSignedIn, safePath } from "@/lib/session";

export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/dang-nhap">) {
  const next = safePath((await searchParams).tiep);
  if (await isSignedIn()) redirect(next);
  return (
    <FormPage title="Chào bạn quay lại" text="Đăng nhập để đặt hàng nhanh hơn với địa chỉ đã lưu." color="bg-sky">
      <LoginForm next={next} />
    </FormPage>
  );
}
