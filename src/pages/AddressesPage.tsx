import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import AddressFields from "@/components/AddressFields";
import ConnectStorePanel from "@/components/ConnectStorePanel";
import { ErrorPanel } from "@/components/StatePanel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAddresses, useAddressMutations } from "@/hooks/useAddresses";
import { EMPTY_ADDRESS, SAMPLE_ADDRESS } from "@/lib/addresses";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { addressFormSchema, type AddressForm } from "@/schemas/forms";
import { useShop } from "@/store/ShopContext";

function AddressBook() {
  const { data: addresses, error, refetch } = useAddresses();
  const { add, remove } = useAddressMutations();
  const { register, handleSubmit, reset, formState } = useForm<AddressForm>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: EMPTY_ADDRESS,
  });

  if (error && !addresses) {
    return <ErrorPanel error={error} onRetry={() => void refetch()} />;
  }

  return (
    <div className="space-y-12">
      {!addresses ? (
        <Skeleton className="h-32 w-full" />
      ) : addresses.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {addresses.map(({ id, name, details, city, phone }) => (
            <li key={id} className="flex flex-col gap-3 border p-5">
              <div>
                <h2 className="font-semibold">{name}</h2>
                <p>
                  {details}, {city}
                  <br />
                  {phone}
                </p>
              </div>
              <Button
                variant="link"
                size="inline"
                className="mt-auto self-start"
                aria-label={`Remove address ${name}`}
                disabled={remove.isPending}
                onClick={() => remove.mutate(id)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-lg">You haven't saved any addresses yet.</p>
      )}

      <section className="max-w-2xl">
        <h2 className="mb-2 text-2xl display">Add an address</h2>
        <p className="mb-5">Use a made-up one: this is a public test system.</p>
        <form
          noValidate
          className="space-y-5"
          onSubmit={(event) =>
            void handleSubmit((values) =>
              add.mutate(values, { onSuccess: () => reset(EMPTY_ADDRESS) }),
            )(event)
          }
        >
          <Button variant="secondary" onClick={() => reset(SAMPLE_ADDRESS)}>
            Fill with a sample address
          </Button>
          <AddressFields register={register} errors={formState.errors} />
          <Button type="submit" disabled={add.isPending}>
            {add.isPending ? "Saving…" : "Save address"}
          </Button>
        </form>
      </section>
    </div>
  );
}

function AddressesPage() {
  useDocumentTitle("Addresses");
  const { session } = useShop();
  return (
    <>
      <h1 className="mb-8 text-4xl display lg:text-6xl">Addresses</h1>
      {session ? (
        <AddressBook />
      ) : (
        <ConnectStorePanel reason="Saved addresses are kept by the shop's order system. Connect to manage them." />
      )}
    </>
  );
}

export default AddressesPage;
