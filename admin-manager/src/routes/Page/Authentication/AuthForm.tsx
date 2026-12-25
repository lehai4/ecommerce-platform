import { useLocation } from "react-router-dom";
import Login from "./Login";
import ForgotPassword from "./PasswordReset/ForgotPassword";
import ResetPassword from "./PasswordReset/ResetPassword";
import Register from "./Register/Register";

const forms: Record<string, JSX.Element> = {
  "/auth/register": <Register />,
  "/auth/forgot-password": <ForgotPassword />,
  "/auth/reset-password": <ResetPassword />,
};

const AuthForm = () => {
  const path = useLocation();
  return (
    <div className="w-full max-w-[420px]">
      {forms[path.pathname] ?? <Login />}
    </div>
  );
};

export default AuthForm;
