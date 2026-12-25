import { Form, Input } from "antd";

/** Receiver, phone and address inputs shared by checkout and the address book */
const AddressFields = () => (
  <>
    <div className="grid gap-x-4 sm:grid-cols-2">
      <Form.Item
        name="customerName"
        label="Full name"
        rules={[{ required: true, whitespace: true, message: "Please enter your name" }]}
      >
        <Input size="large" maxLength={100} placeholder="Nguyen Van A" />
      </Form.Item>
      <Form.Item
        name="phone"
        label="Phone number"
        rules={[
          { required: true, message: "Please enter your phone number" },
          { pattern: /^[0-9+()\-\s]{8,20}$/, message: "Phone number is not valid" },
        ]}
      >
        <Input size="large" placeholder="0901 234 567" />
      </Form.Item>
    </div>
    <Form.Item
      name="shippingAddress"
      label="Shipping address"
      rules={[{ required: true, whitespace: true, message: "Please enter an address" }]}
    >
      <Input.TextArea rows={2} maxLength={300} placeholder="Street, ward, district, city" />
    </Form.Item>
  </>
);

export default AddressFields;
