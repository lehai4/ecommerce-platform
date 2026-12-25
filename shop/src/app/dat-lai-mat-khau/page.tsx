import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/AccountForms";
import FormPage from "@/components/FormPage";

export const metadata: Metadata = { title: "Chọn mật khẩu mới", robots: { index: false } };

export default function ResetPasswordPage() {
  return (
    <FormPage title="Chọn mật khẩu mới" text="Sau khi đổi, bạn đăng nhập lại bằng mật khẩu mới." color="bg-mint">
      <ResetPasswordForm />
    </FormPage>
  );
}
