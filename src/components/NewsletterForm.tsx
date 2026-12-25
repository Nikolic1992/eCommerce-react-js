import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  newsletterSchema,
  type NewsletterForm as Values,
} from "@/schemas/forms";
import FormField from "./FormField";

/** UI only: there's no mailing-list service, and submitting says exactly that. */
function NewsletterForm() {
  const { register, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "" },
  });

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(() => undefined)(event)}
      className="w-full max-w-lg"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <FormField
          label="Email address"
          type="email"
          autoComplete="email"
          className="flex-1"
          error={formState.errors.email?.message}
          {...register("email")}
        />
        <Button type="submit" size="lg" className="h-12 sm:mt-[1.875rem]">
          Sign up
        </Button>
      </div>
      <p role="status" className="mt-3 min-h-6">
        {formState.isSubmitSuccessful &&
          "Sign-up isn't connected in this demo, so your address wasn't sent or stored."}
      </p>
    </form>
  );
}

export default NewsletterForm;
