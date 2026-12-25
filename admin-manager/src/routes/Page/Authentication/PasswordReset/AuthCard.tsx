import Helmet from "@/components/Helmet";
import Logo from "@/components/Logo";
import { Typography } from "antd";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type Props = {
  title: string;
  description: ReactNode;
  children?: ReactNode;
};

/** Frame shared by the password reset pages, same look as sign in */
const AuthCard = ({ title, description, children }: Props) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm lg:border-0 lg:p-0 lg:shadow-none">
    <Helmet title={title}>
      <></>
    </Helmet>
    <div className="mb-8 lg:hidden">
      <Logo label="CMS" dark={false} />
    </div>
    <Typography.Title level={2} style={{ marginBottom: 4 }}>
      {title}
    </Typography.Title>
    <Typography.Paragraph type="secondary" style={{ marginBottom: 28 }}>
      {description}
    </Typography.Paragraph>
    {children}
    <Typography.Paragraph type="secondary" className="text-center !mb-0">
      <Link to="/auth/login">Back to sign in</Link>
    </Typography.Paragraph>
  </div>
);

export default AuthCard;
