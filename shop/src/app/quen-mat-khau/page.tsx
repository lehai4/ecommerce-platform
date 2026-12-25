import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/AccountForms";
import FormPage from "@/components/FormPage";

export const metadata: Metadata = { title: "Quên mật khẩu", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <FormPage title="Quên mật khẩu?" text="Nhập email, shop gửi cho bạn đường dẫn để chọn mật khẩu mới." color="bg-peach">
      <ForgotPasswordForm />
    </FormPage>
  );
}
