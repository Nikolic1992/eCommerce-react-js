import type { AddressForm } from "@/schemas/forms";

export const EMPTY_ADDRESS: AddressForm = {
  name: "",
  details: "",
  city: "",
  phone: "",
};

export const SAMPLE_ADDRESS: AddressForm = {
  name: "Sample address",
  details: "12 Example Street, Flat 3",
  city: "Cairo",
  phone: "0400 000 000",
};
