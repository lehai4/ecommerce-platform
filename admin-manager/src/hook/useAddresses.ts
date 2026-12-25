import AxiosJWTInstance from "@/InstanceAxios";
import { apiErrorMessage } from "@/lib/apiError";
import type { AddressInput, SavedAddress } from "@/type";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAppSelector } from "./useHookRedux";

/** The signed-in customer's address book, default address first */
export const useAddresses = () => {
  const user = useAppSelector((state) => state.auth.login.currentUser);
  const axiosAuth = AxiosJWTInstance({ user });
  /** undefined while loading */
  const [addresses, setAddresses] = useState<SavedAddress[]>();
  const [saving, setSaving] = useState(false);

  /** Every endpoint answers with the updated list. Resolves false on error. */
  const run = async (request: () => Promise<{ data: SavedAddress[] }>) => {
    setSaving(true);
    try {
      const { data } = await request();
      setAddresses(data);
      return true;
    } catch (error) {
      toast.error(apiErrorMessage(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    run(() => axiosAuth.get("/address")).then((ok) => {
      // Pages still work without the address book
      if (!ok) setAddresses([]);
    });
  }, []);

  return {
    addresses,
    saving,
    create: (values: AddressInput) => run(() => axiosAuth.post("/address", values)),
    update: (id: string, values: Partial<AddressInput>) =>
      run(() => axiosAuth.patch(`/address/${id}`, values)),
    remove: (id: string) => run(() => axiosAuth.delete(`/address/${id}`)),
  };
};
