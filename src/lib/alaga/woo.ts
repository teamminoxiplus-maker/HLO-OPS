import { z } from "zod";
import { SHOP_URL } from "./config";

// Reads products from minoxiplus.com's public WooCommerce Store API.
// This is the only source of prices on the ALAGA pages.

const StoreProduct = z.object({
  id: z.number(),
  name: z.string(),
  permalink: z.string().url(),
  is_purchasable: z.boolean().optional().default(true),
  is_in_stock: z.boolean().optional().default(true),
  prices: z.object({
    price: z.string(),
    regular_price: z.string(),
    currency_minor_unit: z.number(),
  }),
  images: z
    .array(z.object({ src: z.string().url(), alt: z.string().optional().default("") }))
    .optional()
    .default([]),
});

export type ShopProduct = {
  id: number;
  name: string;
  permalink: string;
  price: number;
  regularPrice: number;
  inStock: boolean;
  image: { src: string; alt: string } | null;
};

const ENTITIES: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
};

/** WooCommerce returns names with HTML entities (&#8211;, &#038;). */
export function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m);
}

function toPesos(minor: string, unit: number): number {
  const n = Number(minor);
  return Number.isFinite(n) ? n / 10 ** unit : 0;
}

/**
 * Fetch products by ID, in the order given. Cached for 5 minutes.
 * Returns [] when the shop can't be reached, so the page still renders.
 */
export async function getShopProducts(ids: number[]): Promise<ShopProduct[]> {
  if (ids.length === 0) return [];

  const url = `${SHOP_URL}/wp-json/wc/store/v1/products?include=${ids.join(",")}&per_page=${ids.length}`;

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];

    const parsed = z.array(StoreProduct).safeParse(await res.json());
    if (!parsed.success) return [];

    const byId = new Map(
      parsed.data.map((p) => [
        p.id,
        {
          id: p.id,
          name: decodeEntities(p.name),
          permalink: p.permalink,
          price: toPesos(p.prices.price, p.prices.currency_minor_unit),
          regularPrice: toPesos(p.prices.regular_price, p.prices.currency_minor_unit),
          inStock: p.is_in_stock && p.is_purchasable,
          image: p.images[0]
            ? { src: p.images[0].src, alt: decodeEntities(p.images[0].alt) }
            : null,
        } satisfies ShopProduct,
      ]),
    );

    return ids.map((id) => byId.get(id)).filter((p): p is ShopProduct => !!p);
  } catch {
    return [];
  }
}

export function formatPeso(amount: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
