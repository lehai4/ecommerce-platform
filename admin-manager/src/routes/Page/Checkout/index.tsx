import AxiosJWTInstance from "@/InstanceAxios";
import Helmet from "@/components/Helmet";
import PageHeader from "@/components/PageHeader";
import AddressFields from "@/components/address/AddressFields";
import AddressSummary from "@/components/address/AddressSummary";
import CartQuantityInput from "@/components/cart/CartQuantityInput";
import CartWarnings from "@/components/cart/CartWarnings";
import { formatMoney, PAYMENT_METHOD_META, pictureUrl } from "@/constants/order";
import { useAddresses } from "@/hook/useAddresses";
import { useCart } from "@/hook/useCart";
import { useAppSelector } from "@/hook/useHookRedux";
import { apiErrorMessage } from "@/lib/apiError";
import type { Order, PaymentMethod } from "@/type";
import { DeleteOutlined, ShoppingOutlined } from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Empty,
  Form,
  Image,
  Input,
  Radio,
  Skeleton,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

/** Value of the address choice for typing a new one */
const NEW_ADDRESS = "new";

type FieldType = {
  customerName: string;
  phone: string;
  shippingAddress: string;
  note?: string;
  paymentMethod: PaymentMethod;
  /** Id of a saved address, or NEW_ADDRESS */
  addressId?: string;
  saveAddress?: boolean;
};

const Checkout = () => {
  const [form] = Form.useForm<FieldType>();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.login.currentUser);
  const axiosAuth = AxiosJWTInstance({ user });
  const { cart, loading, setQuantity, remove, acceptPrices, reload } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const { addresses, create: saveToBook } = useAddresses();
  const addressId = Form.useWatch("addressId", form);
  const newAddress = !addresses?.length || addressId === NEW_ADDRESS;

  // Pre-fill from the account profile, once the form is on the page
  const hasForm = !!cart?.items.length && !!addresses;
  useEffect(() => {
    if (!hasForm) return;
    axiosAuth
      .get("/user")
      .then(({ data }) => {
        form.setFieldsValue({
          customerName: form.getFieldValue("customerName") || data.name,
          // With saved addresses, the form is only for typing a different one
          shippingAddress:
            form.getFieldValue("shippingAddress") ||
            (addresses?.length ? undefined : data.address),
        });
      })
      .catch(() => undefined);
  }, [hasForm]);

  const onFinish = async ({ addressId, saveAddress, ...values }: FieldType) => {
    const saved = addresses?.find((a) => a.id === addressId);
    const delivery = saved ?? values;
    const address = {
      customerName: delivery.customerName,
      phone: delivery.phone,
      shippingAddress: delivery.shippingAddress,
    };
    setSubmitting(true);
    try {
      const { data } = await axiosAuth.post<Order>("/order/checkout", {
        ...address,
        note: values.note,
        paymentMethod: values.paymentMethod,
      });
      if (!saved && saveAddress) await saveToBook(address);
      await reload();
      toast.success(`Order ${data.code} placed!`);
      navigate(`/orders/${data.id}`, { replace: true });
    } catch (error) {
      toast.error(apiErrorMessage(error));
      // Stock or prices may have moved: show the fresh cart
      reload();
    } finally {
      setSubmitting(false);
    }
  };

  if (!cart || !addresses) {
    return (
      <Card>
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
    );
  }

  if (cart.items.length === 0) {
    return (
      <Card>
        <Helmet title="Checkout">
          <></>
        </Helmet>
        <Empty description="Your cart is empty">
          <Link to="/">
            <Button type="primary" icon={<ShoppingOutlined />}>
              Continue shopping
            </Button>
          </Link>
        </Empty>
      </Card>
    );
  }

  const priceChanged = cart.items.some((i) =>
    i.warnings.some((w) => w.type === "PRICE_CHANGED")
  );

  return (
    <>
      <Helmet title="Checkout">
        <></>
      </Helmet>
      <PageHeader
        title="Checkout"
        description="Check your items and tell us where to deliver."
        backTo="/"
      />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card title="Delivery details" className="lg:col-span-3">
          <Form
            form={form}
            layout="vertical"
            requiredMark="optional"
            onFinish={onFinish}
            disabled={submitting}
            initialValues={{
              paymentMethod: "COD",
              addressId: addresses[0]?.id ?? NEW_ADDRESS,
              saveAddress: true,
            }}
          >
            {addresses.length > 0 && (
              <Form.Item<FieldType>
                name="addressId"
                label="Deliver to"
                rules={[{ required: true }]}
              >
                <Radio.Group className="!flex flex-col gap-2">
                  {addresses.map((address) => (
                    <Radio
                      key={address.id}
                      value={address.id}
                      className="!mr-0 rounded-lg border border-black/10 p-3"
                    >
                      <AddressSummary address={address} />
                    </Radio>
                  ))}
                  <Radio
                    value={NEW_ADDRESS}
                    className="!mr-0 rounded-lg border border-black/10 p-3"
                  >
                    Use another address
                  </Radio>
                </Radio.Group>
              </Form.Item>
            )}
            {newAddress && (
              <>
                <AddressFields />
                <Form.Item<FieldType> name="saveAddress" valuePropName="checked">
                  <Checkbox>Save to my address book</Checkbox>
                </Form.Item>
              </>
            )}
            <Form.Item<FieldType> name="note" label="Note for the shop">
              <Input.TextArea
                rows={2}
                maxLength={500}
                showCount
                placeholder="e.g. Call before delivering"
              />
            </Form.Item>
            <Form.Item<FieldType>
              name="paymentMethod"
              label="Payment"
              rules={[{ required: true }]}
            >
              <Radio.Group className="!grid w-full gap-2 sm:grid-cols-2">
                {(Object.keys(PAYMENT_METHOD_META) as PaymentMethod[]).map((m) => (
                  <Radio
                    key={m}
                    value={m}
                    className="!mr-0 rounded-lg border border-black/10 p-3"
                  >
                    <span className="flex flex-col">
                      <Typography.Text strong>{PAYMENT_METHOD_META[m].label}</Typography.Text>
                      <Typography.Text type="secondary" className="text-xs">
                        {PAYMENT_METHOD_META[m].description}
                      </Typography.Text>
                    </span>
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
            {!cart.canCheckout && (
              <Alert
                className="!mb-4"
                type="error"
                showIcon
                message="Some items can't be ordered. Fix them in your cart first."
              />
            )}
            <Button
              type="primary"
              size="large"
              htmlType="submit"
              loading={submitting}
              disabled={!cart.canCheckout || loading}
              block
            >
              Place order · {formatMoney(cart.total)}
            </Button>
          </Form>
        </Card>

        <Card title={`Your cart (${cart.itemCount})`} className="lg:col-span-2">
          {priceChanged && (
            <Alert
              className="!mb-3"
              type="warning"
              showIcon
              message="Some prices changed since you added them."
              action={
                <Button size="small" onClick={acceptPrices}>
                  OK
                </Button>
              }
            />
          )}
          <div className="flex flex-col divide-y divide-black/5">
            {cart.items.map((item) => (
              <div key={item.productId} className="flex gap-3 py-3 first:pt-0">
                <Image
                  src={pictureUrl(item.picture)}
                  width={56}
                  height={56}
                  preview={false}
                  className="rounded-md object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Typography.Text strong ellipsis>
                      {item.name}
                    </Typography.Text>
                    <Button
                      type="text"
                      size="small"
                      danger
                      aria-label={`Remove ${item.name}`}
                      icon={<DeleteOutlined />}
                      disabled={loading}
                      onClick={() => remove(item.productId)}
                    />
                  </div>
                  <CartWarnings warnings={item.warnings} />
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <CartQuantityInput
                      value={item.quantity}
                      onSave={(quantity) => setQuantity(item.productId, quantity)}
                    />
                    <Typography.Text>{formatMoney(item.lineTotal)}</Typography.Text>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-col gap-1 border-t border-black/5 pt-4">
            <div className="flex justify-between">
              <Typography.Text type="secondary">Subtotal</Typography.Text>
              <Typography.Text>{formatMoney(cart.subtotal)}</Typography.Text>
            </div>
            <div className="flex justify-between">
              <Typography.Text type="secondary">Discount</Typography.Text>
              <Typography.Text type="success">
                −{formatMoney(cart.discountTotal)}
              </Typography.Text>
            </div>
            <div className="mt-1 flex justify-between">
              <Typography.Text strong>Total</Typography.Text>
              <Typography.Text strong className="text-[18px]">
                {formatMoney(cart.total)}
              </Typography.Text>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
};

export default Checkout;
