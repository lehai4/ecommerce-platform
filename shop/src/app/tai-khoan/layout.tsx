import { logout } from "@/actions/account";
import AccountNav from "@/components/AccountNav";
import { getUser, isSignedIn } from "@/lib/session";

export default async function AccountLayout({ children }: LayoutProps<"/tai-khoan">) {
  // The page itself sends visitors to the sign in page
  if (!(await isSignedIn())) return children;
  const user = await getUser();
  return (
    <div className="wrap pt-3">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5 rounded-[22px] bg-sky px-6 py-7 sm:px-10 sm:py-8">
        <div className="min-w-0">
          <p className="text-2xl leading-tight font-semibold tracking-tight break-words sm:text-4xl">
            Chào {user.name || "bạn"}
          </p>
          <p className="mt-1 break-all sm:text-lg">{user.email}</p>
        </div>
        <form action={logout}>
          <button className="pill">Đăng xuất</button>
        </form>
      </div>
      <AccountNav />
      <div className="mt-8 sm:mt-10">{children}</div>
    </div>
  );
}
