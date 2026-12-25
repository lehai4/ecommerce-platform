import { InputNumber } from "antd";
import { useEffect, useState } from "react";
import { useDebouncedCallback } from "use-debounce";

/** Quantity of a cart line, saved once the customer stops typing */
const CartQuantityInput = ({
  value,
  onSave,
}: {
  value: number;
  onSave: (quantity: number) => Promise<boolean>;
}) => {
  const [draft, setDraft] = useState<number | null>(value);

  // Follow the server cart
  useEffect(() => setDraft(value), [value]);

  const save = useDebouncedCallback(async (quantity: number | null) => {
    if (quantity === value) return;
    if (!quantity) return setDraft(value);
    if (!(await onSave(quantity))) setDraft(value);
  }, 500);

  return (
    <InputNumber
      size="small"
      min={1}
      max={100}
      precision={0}
      value={draft}
      onChange={(quantity) => {
        setDraft(quantity);
        // An empty field is only half-way through typing: wait for blur
        if (quantity) save(quantity);
        else save.cancel();
      }}
      onBlur={() => (draft ? save.flush() : setDraft(value))}
      onPressEnter={() => save.flush()}
    />
  );
};

export default CartQuantityInput;
