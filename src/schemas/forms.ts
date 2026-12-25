import { z } from "zod";

export const addressFormSchema = z.object({
  name: z.string().trim().min(2, "Name this address, e.g. Home"),
  details: z.string().trim().min(5, "Enter a street and building"),
  city: z.string().trim().min(2, "Enter a city"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{8,20}$/, "Enter a phone number, e.g. 0400 000 000"),
});

export const storeSignInSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export const storeSignUpSchema = z.object({
  name: z.string().trim().min(3, "Use at least 3 characters"),
  email: z.email("Enter a valid email address"),
  password: z.string().min(6, "Use at least 6 characters"),
});

export const newsletterSchema = z.object({
  email: z.email("Enter a valid email address"),
});

export type AddressForm = z.infer<typeof addressFormSchema>;
export type StoreSignIn = z.infer<typeof storeSignInSchema>;
export type StoreSignUp = z.infer<typeof storeSignUpSchema>;
export type NewsletterForm = z.infer<typeof newsletterSchema>;
