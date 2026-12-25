import { z } from "zod";
import { env } from "@/lib/env";

/**
 * Response shapes of the Route eCommerce API, normalised into the names the UI
 * uses. Verified against the live API, whose quirks are handled here so that no
 * component has to know about them.
 */

/** The wishlist endpoint returns bare file names where others return full URLs. */
const productImage = z
  .string()
  .transform((src) =>
    /^https?:/.test(src) ? src : `${env.apiUrl}/Route-Academy-products/${src}`,
  );

const reference = z.object({
  _id: z.string(),
  name: z.string(),
  slug: z.string(),
});

export const categorySchema = reference
  .extend({ image: z.string() })
  .transform(({ _id, ...rest }) => ({ id: _id, ...rest }));

export const brandSchema = categorySchema;

export const productSchema = z
  .object({
    _id: z.string(),
    title: z.string(),
    description: z.string().default(""),
    quantity: z.number().default(0),
    price: z.number(),
    priceAfterDiscount: z.number().nullish(),
    imageCover: productImage,
    images: z.array(productImage).default([]),
    category: categorySchema,
    subcategory: z.array(reference).default([]),
    brand: brandSchema.nullish(),
    ratingsAverage: z.number().default(0),
    ratingsQuantity: z.number().default(0),
    sold: z.number().default(0),
    createdAt: z.string(),
  })
  .transform((raw) => {
    // The API uses 0 as well as a missing value to mean "not on sale".
    const sale = raw.priceAfterDiscount;
    const onSale = !!sale && sale < raw.price;
    return {
      id: raw._id,
      title: raw.title.trim(),
      description: raw.description,
      stock: raw.quantity,
      listPrice: raw.price,
      price: onSale ? sale : raw.price,
      onSale,
      cover: raw.imageCover,
      images: raw.images,
      category: raw.category,
      subcategories: raw.subcategory.map(({ name, slug }) => ({ name, slug })),
      brand: raw.brand ?? null,
      rating: raw.ratingsAverage,
      ratingCount: raw.ratingsQuantity,
      sold: raw.sold,
      createdAt: raw.createdAt,
    };
  });

/** Skips malformed entries, so one bad record can't take down a whole listing. */
export function listOf<T extends z.ZodType>(item: T) {
  return z.array(z.unknown()).transform((entries) =>
    entries.flatMap((entry): z.output<T>[] => {
      const result = item.safeParse(entry);
      return result.success ? [result.data] : [];
    }),
  );
}

export function pageOf<T extends z.ZodType>(item: T) {
  return z.object({
    metadata: z.object({ numberOfPages: z.number() }),
    data: listOf(item),
  });
}

/** `POST /cart` can return product ids; the other cart endpoints embed products. */
const cartProduct = z.union([
  z.string(),
  z.object({ _id: z.string() }).transform((product) => product._id),
]);

export const cartSchema = z
  .object({
    cartId: z.string().nullish(),
    data: z.object({
      products: z.array(
        z.object({ count: z.number(), product: cartProduct.nullable() }),
      ),
      totalCartPrice: z.number().default(0),
      totalPriceAfterDiscount: z.number().optional(),
    }),
  })
  .transform(({ cartId, data }) => ({
    id: cartId ?? null,
    counts: Object.fromEntries(
      data.products.flatMap((line) =>
        line.product ? [[line.product, line.count]] : [],
      ),
    ) as Record<string, number>,
    total: data.totalCartPrice,
    discountedTotal: data.totalPriceAfterDiscount ?? null,
  }));

export const wishlistSchema = z
  .object({ data: z.array(cartProduct) })
  .transform(({ data }) => data);

export const addressSchema = z
  .object({
    _id: z.string(),
    name: z.string().default("Address"),
    details: z.string().default(""),
    phone: z.string().default(""),
    city: z.string().default(""),
  })
  .transform(({ _id, ...rest }) => ({ id: _id, ...rest }));

export const orderSchema = z
  .object({
    _id: z.string(),
    id: z.number().optional(),
    createdAt: z.string(),
    totalOrderPrice: z.number(),
    taxPrice: z.number().default(0),
    shippingPrice: z.number().default(0),
    paymentMethodType: z.string(),
    isPaid: z.boolean(),
    isDelivered: z.boolean(),
    shippingAddress: z
      .object({
        details: z.string().optional(),
        phone: z.string().optional(),
        city: z.string().optional(),
      })
      .optional(),
    cartItems: z.array(
      z.object({
        _id: z.string(),
        count: z.number(),
        price: z.number(),
        product: z
          .object({
            _id: z.string(),
            title: z.string(),
            imageCover: productImage,
          })
          .nullable(),
      }),
    ),
  })
  .transform((raw) => ({
    id: raw._id,
    number: raw.id ?? null,
    createdAt: raw.createdAt,
    total: raw.totalOrderPrice,
    tax: raw.taxPrice,
    shipping: raw.shippingPrice,
    method: raw.paymentMethodType,
    isPaid: raw.isPaid,
    isDelivered: raw.isDelivered,
    address: raw.shippingAddress ?? null,
    items: raw.cartItems.map((item) => ({
      id: item._id,
      count: item.count,
      price: item.price,
      product: item.product && {
        id: item.product._id,
        title: item.product.title,
        cover: item.product.imageCover,
      },
    })),
  }));

export const authSchema = z.object({ token: z.string() });

export const verifiedTokenSchema = z
  .object({ decoded: z.object({ id: z.string(), name: z.string() }) })
  .transform(({ decoded }) => decoded);

/** Refuses to hand the browser over to anything that isn't Stripe. */
export const checkoutSessionSchema = z
  .object({
    session: z.object({
      url: z.url({ protocol: /^https$/, hostname: /^checkout\.stripe\.com$/ }),
    }),
  })
  .transform(({ session }) => session.url);
