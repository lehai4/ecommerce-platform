import { logout } from "@/actions/account";
import AccountNav from "@/components/AccountNav";
import { LogoutIcon } from "@/components/icons";
import { getUser, isSignedIn } from "@/lib/session";

/** First letter of the given name, which comes last in Vietnamese */
const initial = (name: string) => name.trim().split(/\s+/).at(-1)!.charAt(0).toUpperCase();

export default async function AccountLayout({ children }: LayoutProps<"/tai-khoan">) {
  // The page itself sends visitors to the sign in page
  if (!(await isSignedIn())) return children;
  const user = await getUser();
  return (
    <div className="wrap grid grid-cols-1 items-start gap-x-12 gap-y-8 pt-3 lg:grid-cols-[270px_minmax(0,1fr)] lg:pt-6">
      <aside className="lg:sticky lg:top-24">
        <div className="flex items-center gap-4 rounded-[22px] bg-sky p-4 lg:flex-col lg:items-start lg:p-6">
          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center rounded-full bg-ink text-2xl font-semibold text-white lg:size-20 lg:text-4xl"
          >
            {initial(user.name || user.email)}
          </span>
          <div className="min-w-0 flex-1 lg:w-full">
            <p className="text-xl leading-tight font-semibold break-words lg:text-2xl">{user.name || "Bạn"}</p>
            <p className="truncate text-sm lg:mt-1 lg:text-base" title={user.email}>
              {user.email}
            </p>
          </div>
        </div>
        <div className="mt-3">
          <AccountNav />
        </div>
        <form action={logout} className="mt-1 max-lg:hidden">
          <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left font-medium hover:bg-soft">
            <LogoutIcon width={22} height={22} />
            Đăng xuất
          </button>
        </form>
      </aside>
      <div>
        {children}
        <form action={logout} className="mt-10 lg:hidden">
          <button className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-line font-medium">
            <LogoutIcon />
            Đăng xuất
          </button>
        </form>
      </div>
    </div>
  );
}
