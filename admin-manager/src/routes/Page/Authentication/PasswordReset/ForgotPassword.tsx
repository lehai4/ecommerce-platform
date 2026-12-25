import { apiErrorMessage } from "@/lib/apiError";
import axios from "@/lib/axios";
import { MailOutlined } from "@ant-design/icons";
import { Button, Form, Input } from "antd";
import { useState } from "react";
import { toast } from "react-toastify";
import AuthCard from "./AuthCard";

const ForgotPassword = () => {
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string>();

  const onFinish = async ({ email }: { email: string }) => {
    setSending(true);
    try {
      await axios.post("/password/forgot", { email });
      setSentTo(email);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSending(false);
    }
  };

  if (sentTo) {
    return (
      <AuthCard
        title="Check your email"
        description={
          <>
            If <b>{sentTo}</b> has an account, we sent it a link to choose a new
            password. The link works for 60 minutes. Check the spam folder too.
          </>
        }
      >
        <Button
          size="large"
          block
          className="mb-6"
          onClick={() => setSentTo(undefined)}
        >
          Use another email
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot password"
      description="Enter your email and we will send you a link to choose a new password."
    >
      <Form
        name="forgot-password"
        layout="vertical"
        requiredMark={false}
        size="large"
        onFinish={onFinish}
      >
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Please input your email!" },
            { type: "email", message: "Email format is incorrect" },
          ]}
        >
          <Input
            prefix={<MailOutlined />}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </Form.Item>
        <Form.Item style={{ marginTop: 8 }}>
          <Button type="primary" htmlType="submit" block loading={sending}>
            Send link
          </Button>
        </Form.Item>
      </Form>
    </AuthCard>
  );
};

export default ForgotPassword;
