import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import type { AddressForm } from "@/schemas/forms";
import AddressService from "@/services/AddressService";
import { useShop, type StoreSession } from "@/store/ShopContext";

const addressesQuery = (session: StoreSession | null) =>
  queryOptions({
    queryKey: ["addresses", session?.accountId],
    queryFn: ({ signal }) => AddressService.getAll(session!.token, signal),
    enabled: session !== null,
  });

export function useAddresses() {
  const { session } = useShop();
  return useQuery(addressesQuery(session));
}

export function useAddressMutations() {
  const { session } = useShop();
  const queryClient = useQueryClient();
  const { queryKey } = addressesQuery(session);

  const add = useMutation({
    meta: { errorTitle: "The address wasn't saved" },
    mutationFn: (address: AddressForm) =>
      AddressService.add(session!.token, address),
    onSuccess: (addresses) => {
      queryClient.setQueryData(queryKey, addresses);
      toast.success("Address saved");
    },
  });

  const remove = useMutation({
    meta: { errorTitle: "The address wasn't removed" },
    mutationFn: (id: string) => AddressService.remove(session!.token, id),
    onSuccess: (addresses) => {
      queryClient.setQueryData(queryKey, addresses);
      toast.success("Address removed");
    },
  });

  return { add, remove };
}
