import { z } from "zod";
import { addressSchema, listOf } from "@/schemas/api";
import type { AddressForm } from "@/schemas/forms";
import { request } from "./http";

const addressList = z
  .object({ data: listOf(addressSchema) })
  .transform(({ data }) => data);

const AddressService = {
  getAll: (token: string, signal?: AbortSignal) =>
    request("/v1/addresses", addressList, { token, signal }),

  add: (token: string, address: AddressForm) =>
    request("/v1/addresses", addressList, {
      method: "POST",
      body: address,
      token,
    }),

  remove: (token: string, id: string) =>
    request(`/v1/addresses/${encodeURIComponent(id)}`, addressList, {
      method: "DELETE",
      token,
    }),
};

export default AddressService;
