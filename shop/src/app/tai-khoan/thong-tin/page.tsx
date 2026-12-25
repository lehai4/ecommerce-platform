import type { Metadata } from "next";
import { NameForm, PasswordForm } from "@/components/ProfileForms";
import { getUser, requireSignIn } from "@/lib/session";

export const metadata: Metadata = { title: "Thông tin cá nhân", robots: { index: false } };

export default async function ProfilePage() {
  await requireSignIn("/tai-khoan/thong-tin");
  const user = await getUser();
  return (
    <>
      <h1 className="text-[26px] sm:text-4xl">Thông tin cá nhân</h1>
      <div className="mt-6 grid max-w-4xl grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
        <section>
          <h2 className="text-2xl">Tên của bạn</h2>
          <NameForm name={user.name ?? ""} />
        </section>
        <section>
          <h2 className="text-2xl">Mật khẩu</h2>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
