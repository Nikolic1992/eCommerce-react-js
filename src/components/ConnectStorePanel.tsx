import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useConnectStore } from "@/hooks/useStoreAccount";
import {
  storeSignInSchema,
  storeSignUpSchema,
  type StoreSignIn,
  type StoreSignUp,
} from "@/schemas/forms";
import FormField from "./FormField";

/** A throwaway identity, so nobody has to give a public test API real details. */
function sampleAccount(): StoreSignUp {
  const [first = 0, second = 0] = crypto.getRandomValues(new Uint32Array(2));
  return {
    name: "Sample Shopper",
    email: `shopper.${first.toString(36)}@example.com`,
    password: `Demo-${second.toString(36)}`,
  };
}

type Connect = ReturnType<typeof useConnectStore>;

function SubmitArea({ connect, label }: { connect: Connect; label: string }) {
  return (
    <>
      {connect.error && (
        <p role="alert" className="text-destructive">
          {connect.error.message}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={connect.isPending}
      >
        {connect.isPending ? "Connecting…" : label}
      </Button>
    </>
  );
}

function CreateForm({ connect }: { connect: Connect }) {
  const { register, handleSubmit, reset, formState } = useForm<StoreSignUp>({
    resolver: zodResolver(storeSignUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const { errors } = formState;

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) =>
        void handleSubmit((values) => connect.mutate(values))(event)
      }
    >
      <Button variant="secondary" onClick={() => reset(sampleAccount())}>
        Fill with sample details
      </Button>
      <FormField
        label="Name"
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />
      <FormField
        label="Email"
        type="email"
        autoComplete="off"
        error={errors.email?.message}
        {...register("email")}
      />
      <FormField
        label="Password"
        autoComplete="new-password"
        spellCheck={false}
        hint="Shown so you can note it down. Don't reuse a real password."
        error={errors.password?.message}
        {...register("password")}
      />
      <SubmitArea connect={connect} label="Create and connect" />
    </form>
  );
}

function SignInForm({ connect }: { connect: Connect }) {
  const { register, handleSubmit, formState } = useForm<StoreSignIn>({
    resolver: zodResolver(storeSignInSchema),
    defaultValues: { email: "", password: "" },
  });
  const { errors } = formState;

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) =>
        void handleSubmit((values) => connect.mutate(values))(event)
      }
    >
      <FormField
        label="Store email"
        type="email"
        autoComplete="off"
        error={errors.email?.message}
        {...register("email")}
      />
      <FormField
        label="Store password"
        type="password"
        autoComplete="off"
        error={errors.password?.message}
        {...register("password")}
      />
      <SubmitArea connect={connect} label="Connect" />
    </form>
  );
}

/**
 * Orders live in the Route API, which has its own accounts and can't verify a
 * Clerk session. This is the explicit bridge between the two.
 */
function ConnectStorePanel({ reason }: { reason: string }) {
  const connect = useConnectStore();

  return (
    <section
      aria-labelledby="connect-title"
      className="grid gap-8 lg:grid-cols-2 lg:gap-16"
    >
      <div>
        <h2 id="connect-title" className="text-3xl display lg:text-4xl">
          Connect a store account
        </h2>
        <div className="mt-4 max-w-md space-y-4 leading-relaxed">
          <p>{reason}</p>
          <p>
            The shop's order system keeps its own accounts, separate from your
            sign-in here. For your security the connection isn't saved, so
            you'll connect again after reloading the page.
          </p>
          <p className="border-2 border-tomato p-4">
            <strong className="font-semibold">Use made-up details.</strong> The
            order system is a public test service, and anyone can look up the
            names, emails, phone numbers and addresses stored in it.
          </p>
        </div>
      </div>
      <Tabs
        defaultValue="create"
        onValueChange={() => connect.reset()}
        className="max-w-md gap-6"
      >
        <TabsList className="h-11 w-full">
          <TabsTrigger value="create">New account</TabsTrigger>
          <TabsTrigger value="sign-in">I have one</TabsTrigger>
        </TabsList>
        <TabsContent value="create">
          <CreateForm connect={connect} />
        </TabsContent>
        <TabsContent value="sign-in">
          <SignInForm connect={connect} />
        </TabsContent>
      </Tabs>
    </section>
  );
}

export default ConnectStorePanel;
