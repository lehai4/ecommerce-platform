import type { SavedAddress } from "@/type";
import { Tag, Typography } from "antd";

const AddressSummary = ({ address }: { address: SavedAddress }) => (
  <div className="flex min-w-0 flex-col">
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <Typography.Text strong>{address.customerName}</Typography.Text>
      <Typography.Text type="secondary">{address.phone}</Typography.Text>
      {address.label && <Tag className="!mr-0">{address.label}</Tag>}
      {address.isDefault && (
        <Tag color="geekblue" className="!mr-0">
          Default
        </Tag>
      )}
    </span>
    <Typography.Text className="break-words">{address.shippingAddress}</Typography.Text>
  </div>
);

export default AddressSummary;
