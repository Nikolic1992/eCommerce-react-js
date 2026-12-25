import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode, type SyntheticEvent } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import AddressFields from "@/components/AddressFields";
import ConnectStorePanel from "@/components/ConnectStorePanel";
import PageFallback from "@/components/PageFallback";
import ProductImage from "@/components/ProductImage";
import StatePanel, { ErrorPanel } from "@/components/StatePanel";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useAddresses, useAddressMutations } from "@/hooks/useAddresses";
import { useBag } from "@/hooks/useBag";
import { EMPTY_ADDRESS, SAMPLE_ADDRESS } from "@/lib/addresses";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  useApplyCoupon,
  usePlaceOrder,
  type PaymentMethod,
} from "@/hooks/useOrders";
import { formatCharge, formatPrice } from "@/lib/format";
import { addressFormSchema, type AddressForm } from "@/schemas/forms";
import { CASH_ORDER_FEES } from "@/services/OrderService";
import { useShop } from "@/store/ShopContext";

const NEW_ADDRESS = "new";

const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  description: string;
}[] = [
  {
    value: "cash",
    label: "Cash on delivery",
    description: "Creates a test order straight away.",
  },
  {
    value: "card",
    label: "Card, with Stripe",
    description:
      "Opens Stripe's own page in test mode. Use card 4242 4242 4242 4242 with any future date and CVC.",
  },
];

function ChoiceCard(props: {
  value: string;
  label: string;
  children?: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer gap-3 border p-4 transition-colors has-data-[state=checked]:border-foreground has-data-[state=checked]:bg-accent">
      <RadioGroupItem value={props.value} className="mt-1" />
      <span>
        <span className="block font-medium">{props.label}</span>
        <span className="block text-[0.9375rem] text-muted-foreground">
          {props.children}
        </span>
      </span>
    </label>
  );
}

function CouponForm() {
  const coupon = useApplyCoupon();
  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get("coupon");
    if (typeof code === "string" && code.trim()) coupon.mutate(code.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6">
      <div className="flex gap-2">
        <Input
          name="coupon"
          aria-label="Coupon code"
          placeholder="Coupon code"
          autoComplete="off"
          aria-invalid={coupon.isError}
          aria-describedby="coupon-error"
          className="bg-background"
        />
        <Button
          type="submit"
          variant="outline"
          className="h-12"
          disabled={coupon.isPending}
        >
          Apply
        </Button>
      </div>
      <p id="coupon-error" role="alert" className="mt-1.5 text-destructive">
        {coupon.error?.message}
      </p>
    </form>
  );
}

function OrderSummary({ method }: { method: PaymentMethod }) {
  const { lines, subtotal, cart } = useBag();
  if (!cart) return null;

  const goods = cart.discountedTotal ?? cart.total;
  // The API's cart ignores sale prices, so its total can be above the bag's.
  const difference = cart.total - subtotal;
  const isCash = method === "cash";
  const fees = CASH_ORDER_FEES.shipping + CASH_ORDER_FEES.tax;

  return (
    <section
      aria-labelledby="summary-title"
      className="bg-accent p-6 lg:sticky lg:top-28 lg:self-start lg:p-8"
    >
      <h2 id="summary-title" className="text-2xl display">
        Order summary
      </h2>
      <ul className="mt-5 space-y-3">
        {lines.map(({ product, count }) => (
          <li key={product.id} className="flex items-center gap-3">
            <ProductImage
              src={product.cover}
              alt=""
              className="h-16 w-12 shrink-0"
            />
            <span className="line-clamp-2 min-w-0 flex-1 leading-snug">
              {product.title}
            </span>
            <span className="tabular-nums">×{count}</span>
          </li>
        ))}
      </ul>
      <CouponForm />
      <dl className="mt-4 space-y-2 border-t border-current/20 pt-4 tabular-nums">
        <div className="flex justify-between">
          <dt>Your bag</dt>
          <dd>{formatCharge(subtotal)}</dd>
        </div>
        {difference > 0 && (
          <div className="flex justify-between">
            <dt>Sale prices not applied</dt>
            <dd>+{formatCharge(difference)}</dd>
          </div>
        )}
        {cart.discountedTotal !== null && (
          <div className="flex justify-between">
            <dt>Coupon</dt>
            <dd>−{formatCharge(cart.total - cart.discountedTotal)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>Delivery and tax</dt>
          <dd>{isCash ? formatCharge(fees) : "Shown by Stripe"}</dd>
        </div>
        <div className="flex justify-between pt-2 text-lg font-semibold">
          <dt>{isCash ? "Expected total" : "Before fees"}</dt>
          <dd>{formatCharge(goods + (isCash ? fees : 0))}</dd>
        </div>
      </dl>
      <p className="mt-1 text-sm">
        About {formatPrice(goods + (isCash ? fees : 0))}. Orders are recorded
        and charged in Egyptian pounds.
      </p>
      {difference > 0 && (
        <p className="mt-4 text-sm leading-relaxed">
          The order system charges full price even for sale items, so the test
          order will be recorded at the higher amount.
        </p>
      )}
    </section>
  );
}

function CheckoutForm() {
  const navigate = useNavigate();
  const { cart } = useBag();
  const addresses = useAddresses();
  const { add } = useAddressMutations();
  const placeOrder = usePlaceOrder();
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [chosen, setChosen] = useState<string | null>(null);
  const [saveAddress, setSaveAddress] = useState(false);
  const form = useForm<AddressForm>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: EMPTY_ADDRESS,
  });

  const saved = addresses.data ?? [];
  const addressId = chosen ?? saved[0]?.id ?? NEW_ADDRESS;
  const isBusy =
    placeOrder.isPending || (placeOrder.isSuccess && method === "card");

  async function submitOrder({
    details,
    city,
    phone,
  }: Pick<AddressForm, "details" | "city" | "phone">) {
    if (!cart?.id) return;
    try {
      const result = await placeOrder.mutateAsync({
        method,
        cartId: cart.id,
        address: { details, city, phone },
      });
      if (result.method === "card") {
        window.location.assign(result.url);
        return;
      }
      await navigate({
        to: "/account/orders/$orderId",
        params: { orderId: result.order.id },
        search: { placed: true },
      });
    } catch {
      // Already reported by the mutation's error toast.
    }
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const existing = saved.find((address) => address.id === addressId);
    if (existing) {
      void submitOrder(existing);
      return;
    }
    void form.handleSubmit(
      async (values) => {
        if (saveAddress) {
          // A failed save has its own toast and shouldn't block the order.
          const next = await add.mutateAsync(values).catch(() => null);
          if (next) setChosen(next.at(-1)?.id ?? null);
        }
        await submitOrder(values);
      },
      () => {
        toast.error("Check the delivery address");
      },
    )();
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
      <form noValidate onSubmit={handleSubmit} className="space-y-12">
        <section aria-labelledby="delivery-title">
          <h2 id="delivery-title" className="mb-2 text-2xl display lg:text-3xl">
            Delivery address
          </h2>
          <p className="mb-5 max-w-prose">
            Use a made-up address. Orders in this public test system can be read
            by anyone, and nothing will be delivered.
          </p>
          {saved.length > 0 && (
            <RadioGroup
              value={addressId}
              onValueChange={setChosen}
              aria-labelledby="delivery-title"
              className="mb-5 gap-2 sm:grid-cols-2"
            >
              {saved.map(({ id, name, details, city, phone }) => (
                <ChoiceCard key={id} value={id} label={name}>
                  {details}, {city}
                  <br />
                  {phone}
                </ChoiceCard>
              ))}
              <ChoiceCard value={NEW_ADDRESS} label="Another address">
                Enter it below
              </ChoiceCard>
            </RadioGroup>
          )}
          {addresses.isPending ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            addressId === NEW_ADDRESS && (
              <div className="space-y-5">
                <Button
                  variant="secondary"
                  onClick={() => form.reset(SAMPLE_ADDRESS)}
                >
                  Fill with a sample address
                </Button>
                <AddressFields
                  register={form.register}
                  errors={form.formState.errors}
                />
                <label className="flex cursor-pointer items-center gap-3">
                  <Checkbox
                    checked={saveAddress}
                    onCheckedChange={(checked) =>
                      setSaveAddress(checked === true)
                    }
                  />
                  Save this address to my store account
                </label>
              </div>
            )
          )}
        </section>

        <section aria-labelledby="payment-title">
          <h2 id="payment-title" className="mb-5 text-2xl display lg:text-3xl">
            Payment
          </h2>
          <RadioGroup
            value={method}
            onValueChange={(value) => setMethod(value as PaymentMethod)}
            aria-labelledby="payment-title"
            className="gap-2"
          >
            {PAYMENT_METHODS.map(({ value, label, description }) => (
              <ChoiceCard key={value} value={value} label={label}>
                {description}
              </ChoiceCard>
            ))}
          </RadioGroup>
        </section>

        <Button
          type="submit"
          size="lg"
          className="w-full sm:w-auto sm:min-w-72"
          disabled={isBusy || addresses.isPending || !cart?.id}
        >
          {isBusy
            ? "One moment…"
            : method === "cash"
              ? "Place test order"
              : "Continue to Stripe"}
        </Button>
      </form>
      <OrderSummary method={method} />
    </div>
  );
}

function CheckoutPage() {
  useDocumentTitle("Checkout");
  const { session } = useShop();
  const bag = useBag();

  if (bag.isPending) return <PageFallback />;
  if (bag.error && !bag.lines.length) {
    return (
      <div className="wrap">
        <ErrorPanel error={bag.error} onRetry={() => void bag.refetch()} />
      </div>
    );
  }
  if (!bag.lines.length) {
    return (
      <div className="wrap">
        <StatePanel
          as="h1"
          title="There's nothing to check out"
          action={
            <Button asChild>
              <Link to="/products" search={{}}>
                Browse products
              </Link>
            </Button>
          }
        >
          Add something to your bag first.
        </StatePanel>
      </div>
    );
  }

  return (
    <div className="wrap pt-10 pb-20 lg:pt-14">
      <h1 className="mb-10 text-5xl display lg:text-7xl">Checkout</h1>
      {session ? (
        <CheckoutForm />
      ) : (
        <ConnectStorePanel reason="Placing an order needs an account with the shop's order system. Your bag is copied over when you connect." />
      )}
    </div>
  );
}

export default CheckoutPage;
