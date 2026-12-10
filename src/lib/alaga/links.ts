import { SHOP_URL, type Source } from "./config";

// Every link to minoxiplus.com carries UTM tags. WooCommerce's built-in
// Order Attribution reads them, so each order shows where it came from
// (WooCommerce → Orders → order → "Order attribution": Source = shopee, etc.).
export function shopLink(pathOrUrl: string, source: Source, card: string): string {
  const url = new URL(pathOrUrl, SHOP_URL + "/");
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_medium", "insert-card");
  url.searchParams.set("utm_campaign", "alaga");
  if (card) url.searchParams.set("utm_content", card);
  return url.toString();
}
