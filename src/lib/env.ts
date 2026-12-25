const DEFAULT_API_URL = "https://ecommerce.routemisr.com";

export const env = {
  apiUrl: (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, ""),
  clerkPublishableKey: import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || null,
};
