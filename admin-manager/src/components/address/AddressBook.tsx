import { useAddresses } from "@/hook/useAddresses";
import type { AddressInput, SavedAddress } from "@/type";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Card, Checkbox, Empty, Form, Input, Modal, Popconfirm, Skeleton } from "antd";
import { useState } from "react";
import AddressFields from "./AddressFields";
import AddressSummary from "./AddressSummary";

/** Lets the customer manage their delivery addresses */
const AddressBook = () => {
  const { addresses, saving, create, update, remove } = useAddresses();
  const [form] = Form.useForm<AddressInput>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SavedAddress>();

  const openForm = (address?: SavedAddress) => {
    setEditing(address);
    setOpen(true);
  };

  const onFinish = async (values: AddressInput) => {
    const ok = editing ? await update(editing.id, values) : await create(values);
    if (ok) setOpen(false);
  };

  return (
    <Card
      title="Delivery addresses"
      className="!mt-6"
      extra={
        <Button icon={<PlusOutlined />} onClick={() => openForm()}>
          Add address
        </Button>
      }
    >
      {!addresses ? (
        <Skeleton active paragraph={{ rows: 2 }} />
      ) : addresses.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Save an address to check out faster"
        />
      ) : (
        <div className="flex flex-col divide-y divide-black/5">
          {addresses.map((address) => (
            <div
              key={address.id}
              className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <AddressSummary address={address} />
              <div className="flex shrink-0 items-center gap-1">
                {!address.isDefault && (
                  <Button
                    type="link"
                    size="small"
                    className="!px-0 sm:!px-2"
                    disabled={saving}
                    onClick={() => update(address.id, { isDefault: true })}
                  >
                    Set as default
                  </Button>
                )}
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  aria-label={`Edit ${address.shippingAddress}`}
                  onClick={() => openForm(address)}
                />
                <Popconfirm
                  title="Delete this address?"
                  description="Past orders keep their address."
                  okText="Delete"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => remove(address.id)}
                >
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    aria-label={`Delete ${address.shippingAddress}`}
                    disabled={saving}
                  />
                </Popconfirm>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        title={editing ? "Edit address" : "Add address"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={form.submit}
        okText="Save"
        okButtonProps={{ loading: saving }}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          requiredMark="optional"
          preserve={false}
          onFinish={onFinish}
          initialValues={
            editing && {
              customerName: editing.customerName,
              phone: editing.phone,
              shippingAddress: editing.shippingAddress,
              label: editing.label ?? "",
            }
          }
        >
          <AddressFields />
          <Form.Item name="label" label="Label">
            <Input size="large" maxLength={30} placeholder="Home, Office..." />
          </Form.Item>
          {/* The first address is always the default */}
          {!editing?.isDefault && !!addresses?.length && (
            <Form.Item name="isDefault" valuePropName="checked" className="!mb-2">
              <Checkbox>Use as default address</Checkbox>
            </Form.Item>
          )}
        </Form>
      </Modal>
    </Card>
  );
};

export default AddressBook;
