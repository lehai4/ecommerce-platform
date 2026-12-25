import { useAppDispatch } from "@/hook/useHookRedux";
import { apiErrorMessage } from "@/lib/apiError";
import axios from "@/lib/axios";
import { logOutSuccess } from "@/redux/slice/authSlice";
import { LockOutlined } from "@ant-design/icons";
import { Button, Form, Input } from "antd";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AuthCard from "./AuthCard";

const ResetPassword = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get("token");
  const [saving, setSaving] = useState(false);
  // The link that was refused, so that opening a newer one shows the form again
  const [refusedToken, setRefusedToken] = useState<string>();

  const onFinish = async ({ password }: { password: string }) => {
    if (!token) return;
    setSaving(true);
    try {
      await axios.post("/password/reset", { token, password });
      toast.success("Password changed. Please sign in again.");
      navigate("/auth/login", { replace: true });
      // The API closed every session, so the one kept in this browser is dead
      dispatch(logOutSuccess());
    } catch (error: any) {
      const message = apiErrorMessage(error);
      // Validation errors come as a list, a bad link as a single message
      const badLink =
        error?.response?.status === 400 &&
        !Array.isArray(error.response.data?.message);
      if (badLink) setRefusedToken(token);
      else toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (!token || token === refusedToken) {
    return (
      <AuthCard
        title="Link not valid"
        description="This link has expired or was already used. Ask for a new one to continue."
      >
        <Link to="/auth/forgot-password" className="mb-6 block">
          <Button type="primary" size="large" block>
            Get a new link
          </Button>
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="New password"
      description="Choose a new password. You will be signed out on all devices."
    >
      <Form
        name="reset-password"
        layout="vertical"
        requiredMark={false}
        size="large"
        onFinish={onFinish}
      >
        <Form.Item
          name="password"
          label="New password"
          rules={[
            { required: true, message: "Please input your new password" },
            {
              pattern: /^(?=.*[0-9])(?=.*[a-z]).{8,32}$/,
              message:
                "Password needs 8-32 characters with at least one lowercase letter and one number",
            },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="New password"
            autoComplete="new-password"
          />
        </Form.Item>
        <Form.Item
          name="confirm"
          label="Repeat new password"
          dependencies={["password"]}
          rules={[
            { required: true, message: "Please repeat your new password" },
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                !value || value === getFieldValue("password")
                  ? Promise.resolve()
                  : Promise.reject(new Error("The passwords do not match")),
            }),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Repeat new password"
            autoComplete="new-password"
          />
        </Form.Item>
        <Form.Item style={{ marginTop: 8 }}>
          <Button type="primary" htmlType="submit" block loading={saving}>
            Change password
          </Button>
        </Form.Item>
      </Form>
    </AuthCard>
  );
};

export default ResetPassword;
