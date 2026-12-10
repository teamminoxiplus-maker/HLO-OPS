# ALAGA landing pages

Public pages for the QR codes on marketplace parcel inserts. They live in this app, so every change gets a Vercel preview link.

| URL | Shown to |
|---|---|
| `/alaga/shopee` | Shopee buyers |
| `/alaga/lazada` | Lazada buyers |
| `/alaga/tiktok` | TikTok Shop buyers |
| `/alaga` (and any unknown platform) | Generic version |

Add `?c=B12` to a QR link to compare card designs (B12 = any code of 1–8 letters and numbers).

No login is needed for these pages. All other pages of the Ops Hub still require login.

## How it works

- **Prices:** loaded live from minoxiplus.com (the WooCommerce Store API), refreshed every 5 minutes. Change a price in WooCommerce and the page follows. No prices are typed into this app except the marketplace prices for the comparison.
- **Buying:** "Buy now" opens the product on minoxiplus.com. Customers check out there as usual.
- **Tracking:** every link carries UTM tags (`utm_source=shopee`, `utm_medium=insert-card`, `utm_campaign=alaga`, `utm_content=<card code>`). WooCommerce's built-in **Order Attribution** saves them on each order: open an order and look at the **Order attribution** box (Source: shopee). Requires WooCommerce 8.5 or newer, with Order Attribution switched on (**WooCommerce → Settings → Advanced → Features**).
- **Search engines:** the pages are `noindex`.

## What to edit

Everything is in [`src/lib/alaga/config.ts`](./src/lib/alaga/config.ts):

- `PRODUCTS`: which products are shown (WooCommerce product IDs), their short names, the Tri Active flag, and **marketplace prices** for the "Mas mura dito" table. A row only appears when the marketplace price is higher than the website price.
- `HEADLINES`, `SUBHEAD`: Taglish copy. Words in `*asterisks*` show in gold.
- `WELCOME`: discount wording and the coupon code per platform.
- `DOCTOR`, `DISCLAIMER`: doctor block and medical disclaimer. No cure or guaranteed-result claims.

## Before printing the QR cards

1. **Create the coupons in WooCommerce** (**Marketing → Coupons → Add coupon**), one per code: `ALAGA-SHOPEE`, `ALAGA-LAZADA`, `ALAGA-TIKTOK`, `ALAGA-WELCOME`.
   - Discount type: **Percentage discount**, amount **10**.
   - Usage restriction → (optional) exclude Tri Active.
   - Usage limits → **Usage limit per user: 1**.
   - WooCommerce has no built-in "maximum discount" for percentage coupons, so the ₱200 cap needs a coupon plugin, or change the wording in `WELCOME`.
2. **Add the marketplace prices** to `PRODUCTS` in the config.
3. **Connect the card address `alaga.minoxiplus.com`.** The app already serves short links there:

   | QR link | Shows |
   |---|---|
   | `alaga.minoxiplus.com/shopee` | Shopee page |
   | `alaga.minoxiplus.com/lazada` | Lazada page |
   | `alaga.minoxiplus.com/tiktok` | TikTok Shop page |
   | `alaga.minoxiplus.com` | Generic page |

   On this address every other path shows the generic ALAGA page, so the Ops Hub can never be reached from it. To switch it on:
   - **Vercel:** project **hlo-ops** → **Settings → Domains** → add `alaga.minoxiplus.com`.
   - **Cloudflare** (DNS for minoxiplus.com): add a **CNAME** record, name `alaga`, target `cname.vercel-dns.com`, proxy status **DNS only** (grey cloud).
   - To use a different address, set `ALAGA_HOSTS` in Vercel (comma-separated) and add that domain the same way.
4. Place a test order through each QR link and check the **Order attribution** box on the order.

## Later (needs the WordPress plugin in `teamminoxiplus-maker/minoxiplus-alaga`)

ALAGA points, a true "first order only" check, and holding Tri Active orders for doctor approval all have to run inside WooCommerce. The plugin spec covers them.
