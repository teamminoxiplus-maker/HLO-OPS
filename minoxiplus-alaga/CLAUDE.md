# CLAUDE.md — Minoxiplus ALAGA plugin

Brief for Claude Code when working on this plugin. The full product spec is in [`Spec.md`](./Spec.md): read it before starting a phase.

## Goal
Move repeat customers from Shopee, Lazada and TikTok Shop to minoxiplus.com. Every parcel has an insert card with a QR code to `minoxiplus.com/alaga/<platform>`. This plugin is that page plus the loyalty mechanics that make buying direct worth it.

## Brand
- Brand: MINOXIPLUS by Happy Life Organics Philippines Inc. Partner physician: Doc Ryan Encabo.
- Voice: Taglish headlines ("MAS MURA DITO!", "Galing ka sa Shopee parcel mo?"). Plain English for details, prices and medical info.
- Look: navy `#0A1A3A`, royal blue `#1F45A8`, gold `#D9B45A` / `#F3DFA0`, ivory `#FBF6EE`. Playfair Display 800–900 for headlines, Inter for body text.
- Products: Signature Hair Grower (5% minoxidil spray), Tri Active (minoxidil + finasteride + bakuchiol, men only, prescription), Ketoconazole 2% Shampoo, Hair Supplement Capsules, Scalp Massager, Derma Stamp.

## Stack and rules
- WordPress 6.2+, WooCommerce 8+, PHP 7.4+. HPOS-compatible: always use `wc_get_order()` / `$order->get_meta()`, never `get_post_meta` on orders.
- Must work with both classic and block checkout. Anything collected at checkout goes through coupons, through order meta set in `woocommerce_checkout_order_created` + `woocommerce_store_api_checkout_order_processed`, or through the thank-you page.
- Prefix all classes `MXA_`, options `mxa_`, meta keys `_mxa_`. Sanitize input, escape output, and put a nonce on every form and AJAX call.
- Prices always come from the WooCommerce product, never from JS.
- Medical copy: no cure claims and no guaranteed-result claims. Tri Active never ships without doctor approval (order status `awaiting-rx`).
- Health data (Rx files, review form) stays in the protected `uploads/mxa-rx` folder and in order meta. Never put it in URLs, logs or emails.

## Check your work
```bash
find . -name '*.php' -exec php -l {} \;
node --check assets/alaga.js
```
Run the test list in README.md on a staging site before release.

## Next ideas
- Viber Business Messages integration for the 90-day coach (members' `billing_phone` and `_mxa_viber_optin` are saved).
- Per-card codes (e.g. `/alaga/shopee?c=B12`) to compare card designs.
- Points expiry and a points history page in My Account.
