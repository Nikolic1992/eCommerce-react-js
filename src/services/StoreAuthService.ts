import { authSchema, verifiedTokenSchema } from "@/schemas/api";
import type { StoreSignIn, StoreSignUp } from "@/schemas/forms";
import { request } from "./http";

/** Sign-up requires a phone number and accepts only Egyptian ones. */
const SAMPLE_PHONE = "01012345678";

/** Route API accounts. Separate from Clerk, which this API can't verify. */
const StoreAuthService = {
  signIn: (credentials: StoreSignIn) =>
    request("/v1/auth/signin", authSchema, {
      method: "POST",
      body: credentials,
    }),

  signUp: (details: StoreSignUp) =>
    request("/v1/auth/signup", authSchema, {
      method: "POST",
      body: {
        ...details,
        rePassword: details.password,
        phone: SAMPLE_PHONE,
      },
    }),

  getAccount: (token: string) =>
    request("/v1/auth/verifyToken", verifiedTokenSchema, { token }),
};

export default StoreAuthService;
