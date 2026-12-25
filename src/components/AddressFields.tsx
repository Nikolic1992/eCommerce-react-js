import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { AddressForm } from "@/schemas/forms";
import FormField from "./FormField";

interface AddressFieldsProps {
  register: UseFormRegister<AddressForm>;
  errors: FieldErrors<AddressForm>;
}

function AddressFields({ register, errors }: AddressFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField
        label="Address name"
        placeholder="Home"
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />
      <FormField
        label="City"
        autoComplete="address-level2"
        error={errors.city?.message}
        {...register("city")}
      />
      <FormField
        label="Street and building"
        autoComplete="street-address"
        className="sm:col-span-2"
        error={errors.details?.message}
        {...register("details")}
      />
      <FormField
        label="Phone"
        type="tel"
        autoComplete="tel"
        className="sm:col-span-2"
        error={errors.phone?.message}
        {...register("phone")}
      />
    </div>
  );
}

export default AddressFields;
