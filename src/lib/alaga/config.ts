// ALAGA landing pages: everything you may want to edit lives in this file.
//
// Prices on the page ALWAYS come live from minoxiplus.com (WooCommerce).
// The only prices kept here are the marketplace prices used for the
// "Mas mura dito" comparison. Leave one empty (undefined) to hide that row.

export type Platform = "shopee" | "lazada" | "tiktok";
export type Source = Platform | "alaga"; // "alaga" = generic /alaga page

export const SHOP_URL = (
  process.env.NEXT_PUBLIC_MINOXIPLUS_URL || "https://minoxiplus.com"
).replace(/\/+$/, "");

export const PLATFORMS: Record<Platform, { label: string }> = {
  shopee: { label: "Shopee" },
  lazada: { label: "Lazada" },
  tiktok: { label: "TikTok Shop" },
};

// Wrap words in *asterisks* to show them in gold.
// Every page names all three marketplaces, so one card design works for any parcel.
const HEADLINE_ALL = "Galing ka sa Shopee, Lazada o TikTok Shop parcel mo? *MAS MURA DITO!*";
export const HEADLINES: Record<Source, string> = {
  shopee: HEADLINE_ALL,
  lazada: HEADLINE_ALL,
  tiktok: HEADLINE_ALL,
  alaga: HEADLINE_ALL,
};

export const SUBHEAD =
  "Same authentic MINOXIPLUS products, shipped direct from Happy Life Organics. Better prices when you order on minoxiplus.com, plus a welcome discount on your first order.";

// Welcome offer. The coupon codes must exist in WooCommerce
// (Marketing → Coupons) before the QR cards go out. See ALAGA.md.
export const WELCOME = {
  enabled: true,
  percent: 10,
  maxPesos: 200,
  codes: {
    shopee: "ALAGA-SHOPEE",
    lazada: "ALAGA-LAZADA",
    tiktok: "ALAGA-TIKTOK",
    alaga: "ALAGA-WELCOME",
  } as Record<Source, string>,
};

export type AlagaProduct = {
  /** WooCommerce product ID on minoxiplus.com. */
  id: number;
  /** Short name for the page (the shop's full product names are long). */
  label: string;
  /** Prescription product (Tri Active). */
  rx?: boolean;
  /** Marketplace prices in pesos, for the comparison table. */
  marketplace: Partial<Record<Platform, number>>;
};

// Shown in this order. IDs checked against minoxiplus.com on 2026-12-10.
export const PRODUCTS: AlagaProduct[] = [
  { id: 30295, label: "MINOXIPLUS Signature Hair Grower", marketplace: {} },
  { id: 30740, label: "Minoxiplus Tri Active", rx: true, marketplace: {} },
  { id: 30454, label: "Ketoconazole 2% Anti-Dandruff Shampoo", marketplace: {} },
  { id: 31956, label: "Hair Growth Supplement (90 capsules)", marketplace: {} },
  { id: 30452, label: "Scalp Massager", marketplace: {} },
  { id: 30546, label: "Derma Scalp Stamp 0.5mm", marketplace: {} },
];

export const DOCTOR = {
  name: "Doc Ryan Encabo",
  role: "Partner physician, MINOXIPLUS",
  message:
    "Tri Active contains finasteride and is for men only. Our partner doctor can guide you on proper use of your MINOXIPLUS products, so you get the most out of your routine.",
};

export const DISCLAIMER =
  "Results vary from person to person and are not guaranteed. Use as directed and read the label before use. Minoxidil products are for external use only. Tri Active contains finasteride and is for men only; consult a doctor before use. Consult a doctor if you have a medical condition or take other medicines.";

export function sourceFromParam(param: string | undefined): Source {
  const key = (param || "").toLowerCase();
  return key in PLATFORMS ? (key as Platform) : "alaga";
}

export function sourceLabel(source: Source): string {
  return source === "alaga" ? "Marketplace" : PLATFORMS[source].label;
}

/** Card code from ?c= : 1–8 letters/digits, uppercased, or "". */
export function sanitizeCard(value: string | string[] | undefined): string {
  const raw = (Array.isArray(value) ? value[0] : value || "").trim().toUpperCase();
  return /^[A-Z0-9]{1,8}$/.test(raw) ? raw : "";
}
