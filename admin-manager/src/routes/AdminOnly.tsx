import AxiosJWTInstance from "@/InstanceAxios";
import Logo from "@/components/Logo";
import { useAppDispatch, useAppSelector } from "@/hook/useHookRedux";
import { signOut } from "@/redux/api";
import { Button, Result } from "antd";
import { useNavigate } from "react-router-dom";

/** Shown to customers who sign in here instead of in the shop */
const AdminOnly = () => {
  const dispath = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.login.currentUser);
  const axiosCustom = AxiosJWTInstance({ user });

  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-slate-50 p-6">
      <Logo dark={false} />
      <Result
        status="403"
        title="This area is for shop staff"
        subTitle={`${user?.user?.email ?? "This account"} is a customer account. Ask an admin for access, or sign in with another account.`}
        extra={
          <Button
            type="primary"
            onClick={() => signOut({ dispath, navigate, axiosCustom, user })}
          >
            Log out
          </Button>
        }
      />
    </div>
  );
};

export default AdminOnly;
