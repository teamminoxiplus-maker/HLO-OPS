# Spec.md — Minoxiplus ALAGA plugin

**Plugin:** `minoxiplus-alaga` · **Owner:** Happy Life Organics Philippines Inc. · **Status:** Draft v1 (2026-12-10)

This is the build spec for Claude Code. [`CLAUDE.md`](./CLAUDE.md) holds the standing rules (stack, prefixes, security, brand). This file says **what** to build, **in what order**, and **how to know it is done**. If this spec and CLAUDE.md disagree, CLAUDE.md wins. Flag the conflict instead of guessing.

---

## 1. Problem and goal

Most Minoxiplus orders come through Shopee, Lazada and TikTok Shop. Those channels take a commission of roughly 10–20% and keep the customer relationship. Hair-loss treatment is a repeat purchase: minoxidil users reorder every 1–2 months for 6+ months. So every repeat buyer who moves to minoxiplus.com is worth a lot.

**ALAGA** ("care") is the direct-buyer program. Every marketplace parcel contains an insert card with a QR code that opens `minoxiplus.com/alaga/<platform>`. The plugin delivers:

1. **A landing page** per platform that tells the customer why buying direct is better (lower price, points, doctor support) and gets them to a first direct order.
2. **Attribution.** We know which platform (and later, which card design) each direct order came from.
3. **Loyalty mechanics.** A welcome discount, points on every order, and a 90-day treatment coach, so the customer comes back to the site instead of the marketplace.
4. **Safe Rx handling** for Tri Active (finasteride). The order is held until Doc Ryan approves it.

### Success metrics (reported in the admin dashboard, §10)
| Metric | Definition |
|---|---|
| Card scan rate | Landing views per platform ÷ marketplace orders shipped (entered manually) |
| Landing → order conversion | Orders with `_mxa_source` ÷ unique landing visitors |
| Repeat direct rate | ALAGA customers with ≥2 completed direct orders within 120 days |
| Points liability | Sum of unredeemed points × peso value |

---

## 2. Scope

### In scope for v1 (Phases 1–4)
- `/alaga/{shopee|lazada|tiktok}` landing pages (plus a generic `/alaga/` fallback)
- Source attribution cookie, saved to order meta on both checkout types
- A welcome coupon per platform, valid on the first direct order only
- An ALAGA points ledger: earn on completion, reverse on refund or cancel, redeem as a coupon
- My Account "ALAGA" tab: balance, how to earn and redeem, Viber opt-in
- Thank-you page module: Viber opt-in, plus the Rx upload or review form for Tri Active
- Custom order status `awaiting-rx` with a doctor review screen
- 90-day coach emails (days 7, 30, 60, 90) through Action Scheduler
- Admin: settings page and a simple report

### Out of scope for v1 (see §13, Next ideas)
- Viber Business Messages sending (v1 only collects consent)
- Per-card codes in reports (v1 already **captures** `?c=`, see §5)
- Points expiry and a full points history page
- Subscriptions or auto-ship
- A native app or SMS

---

## 3. Users and roles

| Who | How they interact |
|---|---|
| **Marketplace customer** (guest) | Scans the QR code, lands on `/alaga/shopee`, places a first direct order |
| **ALAGA member** | Any customer with an account and ≥1 direct order. Earns and redeems points, gets coach emails |
| **Shop manager** (`manage_woocommerce`) | Configures settings, views the report, handles orders |
| **Doctor** (new role `mxa_doctor`, cap `mxa_review_rx`) | Doc Ryan. Sees **only** the Rx review queue and the order details needed to approve or reject |

Administrators also get `mxa_review_rx`. Shop managers do **not** get it by default; a setting can grant it.

---

## 4. Customer journey

```
Parcel insert card (QR)
  → minoxiplus.com/alaga/shopee[?c=B12]
     → set cookie mxa_src (platform, card, first_seen)
     → landing page: hero · price comparison · welcome offer · products · Doc Ryan · FAQ
        → "Claim my discount" → adds product + applies coupon ALAGA-SHOPEE → cart/checkout
           → checkout (classic or block) → order meta _mxa_source / _mxa_card
              → thank-you page: create account / Viber opt-in / (Tri Active: Rx form)
                 → order completed → points awarded → coach emails day 7/30/60/90
                    → reorder on site with points → repeat
```

---

## 5. Feature spec

### 5.1 Landing page `/alaga/<platform>`

**Routing**
- Add a rewrite rule `^alaga/?([a-z]*)/?$` → `index.php?mxa_alaga=1&mxa_platform=$matches[1]`. Flush the rules on activation and deactivation only.
- Allowed platforms come from the option `mxa_platforms` (default `shopee`, `lazada`, `tiktok`). An unknown or empty platform renders the **generic** variant (no platform-specific headline). It never shows a 404.
- The page is rendered from a plugin template, `templates/landing.php`, inside the theme's `get_header()` / `get_footer()`. It can be overridden by `yourtheme/minoxiplus-alaga/landing.php`.
- Add `noindex` (these are campaign pages) and a canonical tag pointing to `/alaga/`.

**Sections (in order)**
1. **Hero.** Taglish headline per platform (editable in settings), e.g. *"Galing ka sa Shopee parcel mo? MAS MURA DITO!"*. A one-line English subhead, primary CTA "Claim my ₱X welcome discount", and a secondary "See products".
2. **Price comparison.** For each featured product: the marketplace price (product meta `_mxa_marketplace_price_<platform>`, entered by an admin) next to the **site price from `$product->get_price()`**, and the computed savings. Hide a row when the marketplace price is empty or not higher than the site price. All numbers are rendered server-side.
3. **Member benefits.** Welcome discount, points (show the earn rate in plain words: "₱1 back for every ₱20"), free shipping threshold (if WooCommerce has one), and the doctor-supported 90-day guide.
4. **Product grid.** Featured product IDs come from the option `mxa_featured_products`. Each card has an image, name, price and an "Add to cart" button (standard WooCommerce `add-to-cart` link plus a nonce-free GET param `mxa_apply=1`, see §5.3). Tri Active shows a "Prescription required · Men only" badge.
5. **Doc Ryan block.** Photo, name, credentials text (from settings), and a short line about consultation. No outcome promises.
6. **FAQ.** Accordion, content in settings (repeater of question/answer pairs). Ships with defaults: Is it the same product? Is it authentic? How long before I see results? (Answer: *"Many users notice changes after 3–6 months of consistent use; results vary."*) What about shipping, COD, and points?
7. **Footer disclaimer.** The medical disclaimer from settings.

**Assets**
- `assets/alaga.css` and `assets/alaga.js` are enqueued **only** on ALAGA pages (and the My Account tab and thank-you page where needed).
- Fonts: Playfair Display 800/900 and Inter 400/600, loaded with `display=swap`. A setting allows self-hosting.
- JS is vanilla (no jQuery dependency) and handles only the FAQ accordion, smooth scroll, and the analytics ping. **JS never computes or submits prices.**
- Target: Lighthouse mobile performance ≥ 85, and the page usable on a 360 px wide screen.

### 5.2 Source attribution

- On landing, set cookie `mxa_src` with a JSON value `{"p":"shopee","c":"B12","t":1765330000}`, signed with an HMAC (`wp_hash`) so it can't be edited. Lifetime: 30 days. Flags: `SameSite=Lax`, `Secure` on HTTPS, `HttpOnly`.
- `c` (card code) is sanitized to `^[A-Z0-9]{1,8}$` or dropped.
- **Last-touch wins**: a new scan overwrites the cookie.
- On order creation, write the order meta in **both** hooks, idempotently:
  - `woocommerce_checkout_order_created` (classic)
  - `woocommerce_store_api_checkout_order_processed` (block)
  - Meta: `_mxa_source` (platform), `_mxa_card` (code or empty), `_mxa_first_seen` (timestamp).
- Show the source as a column in the orders list (HPOS and legacy screens) and in a small "ALAGA" box on the order edit screen.
- **Landing views:** a `POST` to `admin-ajax.php?action=mxa_view` (nonce) increments a daily counter in the table `{prefix}mxa_daily_stats (day, platform, card, views, uniques)`. Uniques are counted the first time the cookie is set. No IP addresses are stored.

### 5.3 Welcome offer (first direct order)

- One coupon per platform, created on activation if missing: `ALAGA-SHOPEE`, `ALAGA-LAZADA`, `ALAGA-TIKTOK`, `ALAGA-WELCOME` (generic). Type and amount come from settings (default: 10% off, max ₱200; minimum spend from settings).
- Coupon meta `_mxa_welcome = 1`. Validity is checked server-side in `woocommerce_coupon_is_valid`:
  - Reject the coupon if the billing email **or** billing phone (normalized to `+63…`) matches any earlier order in status `processing`, `completed`, `awaiting-rx` or `on-hold`. Use `wc_get_orders()` with `billing_email` / meta query on phone, `limit 1`, `return ids`.
  - Message: *"The ALAGA welcome discount is for your first order on minoxiplus.com."*
  - Recheck at checkout (block checkout recalculates via the Store API, so the same filter covers it).
- **Auto-apply:** when a request has `mxa_apply=1` and a valid `mxa_src` cookie, on `wp_loaded` apply the platform coupon to the cart if it isn't already applied. Do this only once per session (`WC()->session` flag).
- Excluded products: none by default. A setting allows excluding Tri Active.

### 5.4 ALAGA points

**Rules (all values are settings)**
| Setting | Default |
|---|---|
| Earn rate | 1 point per ₱20 of **items subtotal after discounts**, excluding shipping, fees and tax |
| Point value at redemption | 1 point = ₱1 |
| Minimum redeem | 100 points |
| Maximum redeem per order | 30% of the cart subtotal |
| Award trigger | order status → `completed` |
| Earn eligibility | logged-in customers only. A guest order is linked when an account is created with the same email (see below) |

**Storage**
- Custom table `{prefix}mxa_points_ledger`:
  `id BIGINT PK, user_id BIGINT, order_id BIGINT NULL, delta INT, reason VARCHAR(32), note VARCHAR(191), created_at DATETIME`, with an index on `(user_id, created_at)` and a unique key on `(order_id, reason)` for idempotency.
- Reasons: `earn`, `redeem`, `reverse_earn`, `refund_redeem`, `admin_adjust`, `expire` (expire is reserved for later).
- Cached balance in user meta `_mxa_points_balance`, recomputed from the ledger on each write inside a DB transaction (or `SELECT … FOR UPDATE` on InnoDB).
- Create the table with `dbDelta` and track the schema version in the option `mxa_db_version`.

**Earning and reversal**
- `woocommerce_order_status_completed` → insert `earn` (the unique key prevents doubles). Store `_mxa_points_earned` on the order.
- `woocommerce_order_status_cancelled` / `refunded`, and partial refunds (`woocommerce_order_refunded`) → insert a proportional `reverse_earn`. The balance may go negative. Display it as 0, and keep the negative value so it is netted against future earnings.
- **Guest linking:** on `woocommerce_created_customer` and on login, attach earlier guest orders with the same billing email that have `_mxa_source` and no `_mxa_points_earned`, then award their points.

**Redemption (works on classic and block checkout)**
- On the cart, the My Account tab, and as a classic checkout notice: "You have 340 points (₱340). Use them?" with a button that POSTs (nonce) to `admin-ajax.php?action=mxa_redeem` with the number of points.
- The server validates the balance and caps, then creates a **single-use, user-restricted fixed-cart coupon** `MXA-PTS-<random>` (meta `_mxa_points_coupon = <points>`, `usage_limit 1`, `email_restrictions = [user email]`, expiry 24 h) and applies it to the cart. Because this is a normal coupon, block checkout shows it with no extra integration.
- When an order is created with that coupon, insert a `redeem` ledger row (negative delta). If the order is cancelled or refunded, insert `refund_redeem`.
- A cron job (daily, Action Scheduler) deletes unused expired `MXA-PTS-*` coupons.
- Only one points coupon per cart. Applying a new one removes the old one.

### 5.5 My Account → "ALAGA" tab

- Endpoint `alaga` (`add_rewrite_endpoint`, `EP_ROOT | EP_PAGES`), shown in the account menu after Orders.
- Shows: points balance with its peso value, how to earn, the redeem button, the last 10 ledger rows (the full history page is a later idea), Viber opt-in toggle, coach email opt-out toggle, and an ALAGA member since date.
- The opt-in and opt-out toggles POST with a nonce and update user meta `_mxa_viber_optin` (`yes|no` + timestamp `_mxa_viber_optin_at`) and `_mxa_coach_optout`.

### 5.6 Thank-you page module

Hook: `woocommerce_thankyou` (works with both checkouts). Render only for the order owner. Verify it with `$order->get_order_key()` against the `key` query arg, the way WooCommerce does.
1. **Account prompt** (guests): "Create an account to collect your N points". This links to registration with the email prefilled. Linking happens as in §5.4.
2. **Viber opt-in**: checkbox, plus a phone field prefilled from `billing_phone`. AJAX `mxa_viber_optin` (nonce, order key) saves the order meta `_mxa_viber_optin` and, if the customer has a user account, the user meta. Consent copy: *"Send me order updates and hair-care reminders on Viber. I can stop anytime."*
3. **Rx module** (only if the order contains an Rx product, see §5.7).

### 5.7 Tri Active prescription flow

**Flagging products:** add a product checkbox "Requires doctor approval (Rx)" saved to product meta `_mxa_requires_rx = yes`. Tri Active ships with it set.

**At cart and checkout (both types)**
- A cart notice on any cart with an Rx item: *"Tri Active is for men only and needs a prescription or a quick review by our partner doctor before it ships. You'll complete this right after checkout."*
- Classic checkout gets a required checkbox. Block checkout instead requires the checkbox on the thank-you page **before** review can start. This keeps us within CLAUDE.md's rule on checkout collection.

**Order status**
- Register `wc-awaiting-rx`, labelled "Awaiting doctor approval". Add it to the order status list, to the bulk actions, and to the statuses counted as "paid" for reports.
- When an order contains an Rx item:
  - Prepaid gateways: filter `woocommerce_payment_complete_order_status` → `awaiting-rx`.
  - COD / bank transfer: filter `woocommerce_cod_process_payment_order_status` / `woocommerce_bacs_process_payment_order_status` → `awaiting-rx`.
  - Add a safety net on `woocommerce_order_status_processing`: if the order has an Rx item and `_mxa_rx_status !== 'approved'`, set it back to `awaiting-rx` and add an order note.
- Mixed carts are held **as a whole order**. No split shipments in v1.

**Customer submission (thank-you page and My Account → Orders → View order)**
- Option A: **Upload an Rx** (jpg/png/pdf, ≤ 5 MB, MIME checked with `wp_check_filetype_and_ext` + `finfo`).
- Option B: **Doctor review form** with fields: age (must be ≥ 18), sex (must be male), hair-loss pattern, duration, current medications (free text), allergies, conditions (checklist: liver disease, prostate cancer history, planning to conceive with partner, etc.), and consent to an async consult. Disqualifying answers show a polite message, and the order is flagged for staff to contact the customer and refund.
- Submit via AJAX `mxa_rx_submit` (nonce + order key + ownership check).

**Storage of health data**
- Files go to `wp-content/uploads/mxa-rx/<yyyy>/<random-32-hex>.<ext>`. The folder has `.htaccess` (`Require all denied` + `Deny from all`), `index.php`, and `web.config` for IIS. Nginx needs a documented rule (in the README).
- Order meta: `_mxa_rx_file` (relative path), `_mxa_rx_review` (JSON of the form answers), `_mxa_rx_status` (`pending|approved|rejected`), `_mxa_rx_reviewer` (user ID), `_mxa_rx_reviewed_at`, `_mxa_rx_decision_note`.
- **Never** put health data in URLs, logs (`wc_get_logger` messages contain only order IDs), order notes (notes say "Rx submitted", not the content), or emails.
- The file is viewed through `admin-ajax.php?action=mxa_rx_file&order=ID&_wpnonce=…`, which checks `mxa_review_rx` and streams the file with `Content-Disposition: inline` and `Cache-Control: no-store`.
- When an order is deleted (or erased via WP privacy erasure), delete the file and meta. Register a personal-data exporter and eraser for the `_mxa_rx_*` keys.

**Doctor review**
- Admin page **WooCommerce → Rx Review** (cap `mxa_review_rx`): a queue of `awaiting-rx` orders with submitted data, oldest first, showing waiting time.
- The detail view shows the order items, customer first name and age, the form answers or file viewer, and previous Rx decisions for the same customer.
- Actions (nonce): **Approve** sets `_mxa_rx_status=approved` and the status to `processing`. **Reject** (note required) sets `_mxa_rx_status=rejected` and the status to `on-hold`, and staff is notified to refund. **Request info** sends an email asking the customer to log in, with **no** health data in the email.
- Customer emails (WC email classes so templates can be overridden): "We received your order — doctor review pending", "Approved — your order is being prepared", "We couldn't approve Tri Active — here's what happens next". Generic wording only.
- An approved Rx stays valid for repeat orders for N days (setting, default 180). Repeat orders with a valid prior approval skip the review, and an order note records which approval was reused.

### 5.8 90-day coach (email v1)

- On the **first** completed direct order containing Signature Hair Grower or Tri Active, schedule Action Scheduler jobs for day 7, 30, 60 and 90 (group `mxa_coach`).
- Each email: application tips, a "take a progress photo" reminder (stored by the customer, not uploaded to us), a reorder CTA timed to when the bottle runs out (setting: days per bottle, default 30), and points balance.
- Skip a step if the customer has opted out (`_mxa_coach_optout`), or if a newer order exists for the day-30/60 reorder nudge (send a tips-only version instead).
- Copy rules: no "guaranteed regrowth", "cure" or "permanent". Mention that shedding in the first weeks can happen and that results vary. Include a "talk to Doc Ryan" link.
- Data needed for Viber later: `billing_phone`, `_mxa_viber_optin`. Store nothing else for it now.

---

## 6. Admin settings

Path: **WooCommerce → ALAGA** (cap `manage_woocommerce`), built on the WC Settings API (a custom settings tab with sections).

| Section | Options (`mxa_` prefix) |
|---|---|
| General | `platforms`, `featured_products`, `doctor_name`, `doctor_credentials`, `doctor_photo_id`, `disclaimer`, `self_host_fonts` |
| Landing copy | `hero_headline_<platform>`, `hero_subhead_<platform>`, `faq` (JSON) |
| Welcome offer | `welcome_type`, `welcome_amount`, `welcome_max`, `welcome_min_spend`, `welcome_exclude_rx` |
| Points | `points_earn_per`, `points_value`, `points_min_redeem`, `points_max_pct`, `points_enabled` |
| Rx | `rx_validity_days`, `rx_manager_can_review`, `rx_notify_email` |
| Coach | `coach_enabled`, `coach_days_per_bottle` |

Product meta (product data panel → "ALAGA" tab): `_mxa_requires_rx`, `_mxa_marketplace_price_shopee`, `_mxa_marketplace_price_lazada`, `_mxa_marketplace_price_tiktok`.

---

## 7. Data model summary

| Where | Key | Notes |
|---|---|---|
| Cookie | `mxa_src` | Signed JSON with platform, card and first-seen time. 30 days. HttpOnly |
| Order meta | `_mxa_source`, `_mxa_card`, `_mxa_first_seen` | Attribution |
| Order meta | `_mxa_points_earned`, `_mxa_points_redeemed` | Points |
| Order meta | `_mxa_viber_optin` | Consent at order time |
| Order meta | `_mxa_rx_file`, `_mxa_rx_review`, `_mxa_rx_status`, `_mxa_rx_reviewer`, `_mxa_rx_reviewed_at`, `_mxa_rx_decision_note` | Health data: protected |
| User meta | `_mxa_points_balance`, `_mxa_viber_optin`, `_mxa_viber_optin_at`, `_mxa_coach_optout`, `_mxa_member_since` | |
| Coupon meta | `_mxa_welcome`, `_mxa_points_coupon` | |
| Product meta | `_mxa_requires_rx`, `_mxa_marketplace_price_<platform>` | |
| Table | `{prefix}mxa_points_ledger` | §5.4 |
| Table | `{prefix}mxa_daily_stats` | §5.2 |
| Options | `mxa_*` | §6. Also `mxa_db_version` |

All order reads and writes go through `wc_get_order()`, `$order->get_meta()`, `$order->update_meta_data()` and `$order->save()`.

---

## 8. Endpoints

| Action | Type | Auth | Purpose |
|---|---|---|---|
| `mxa_view` | admin-ajax POST, nopriv | nonce | Landing view counter |
| `mxa_redeem` | admin-ajax POST | logged in + nonce | Create and apply a points coupon |
| `mxa_viber_optin` | admin-ajax POST, nopriv | nonce + order key | Thank-you opt-in |
| `mxa_account_prefs` | admin-ajax POST | logged in + nonce | My Account toggles |
| `mxa_rx_submit` | admin-ajax POST, nopriv | nonce + order key + owner | Rx upload or review form |
| `mxa_rx_file` | admin-ajax GET | `mxa_review_rx` + nonce | Stream an Rx file |
| `mxa_rx_decide` | admin POST | `mxa_review_rx` + nonce | Approve, reject or request info |

Rate-limit the nopriv actions with a transient keyed on a hash of the order key or session (e.g. 10 per minute).

---

## 9. Plugin structure

```
minoxiplus-alaga/
  minoxiplus-alaga.php        header, constants, autoloader, HPOS + blocks compatibility declarations
  uninstall.php               drops tables/options only if mxa_delete_data_on_uninstall = yes
  CLAUDE.md  Spec.md  README.md (install + staging test list)
  includes/
    class-mxa-plugin.php      bootstrap, hooks wiring
    class-mxa-install.php     activation: tables, coupons, role, rx folder, rewrite flush
    class-mxa-landing.php     rewrite, template, assets, view ping
    class-mxa-attribution.php cookie, order meta (both checkout hooks), admin column
    class-mxa-welcome.php     coupon validation, auto-apply
    class-mxa-points.php      ledger, earn/reverse, balance
    class-mxa-redeem.php      points-coupon creation, cleanup
    class-mxa-account.php     My Account endpoint
    class-mxa-thankyou.php    thank-you modules
    class-mxa-rx.php          status, holds, submission, storage, file streaming, privacy hooks
    class-mxa-rx-admin.php    review queue + decisions
    class-mxa-coach.php       Action Scheduler jobs
    class-mxa-emails.php      registers WC_Email subclasses
    class-mxa-settings.php    WC settings tab + product data tab
    class-mxa-report.php      admin report
    emails/                   class-mxa-email-*.php
  templates/
    landing.php  account-alaga.php  thankyou-*.php  emails/*.php
  assets/
    alaga.css  alaga.js  admin.css  img/
  languages/minoxiplus-alaga.pot
```

Compatibility declarations in the main file:
```php
add_action( 'before_woocommerce_init', function () {
    if ( class_exists( \Automattic\WooCommerce\Utilities\FeaturesUtil::class ) ) {
        \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
        \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'cart_checkout_blocks', __FILE__, true );
    }
} );
```
If WooCommerce is inactive, show an admin notice and do nothing else.

---

## 10. Admin report

**WooCommerce → ALAGA → Report**: a date range (default last 30 days) and a per-platform table: views, uniques, orders with `_mxa_source`, conversion %, revenue, average order value, welcome-coupon uses, and repeat customers. Below it: points issued, redeemed, outstanding (₱ liability), the Rx queue size, and the median approval time. CSV export with a nonce. Card-code breakdown is hidden until per-card codes are in use.

---

## 11. Non-functional requirements

- **Security:** `check_ajax_referer` / `wp_verify_nonce` on every write. `current_user_can` on every admin action. `sanitize_text_field` / `absint` / `wc_clean` on input. `esc_html` / `esc_attr` / `esc_url` / `wp_kses_post` on output. `$wpdb->prepare` for all custom SQL.
- **Performance:** no queries on the frontend outside ALAGA pages, the cart, checkout and the account tab. Cache the balance in user meta. Do the welcome-coupon "previous order" lookup with `limit 1` and return IDs only.
- **i18n:** text domain `minoxiplus-alaga`. Taglish strings are translatable too.
- **Accessibility:** WCAG AA contrast (gold on navy only for large text), keyboard-operable FAQ, form labels.
- **Compatibility:** test with HPOS on, HPOS off with sync on, Classic checkout, Block checkout, PHP 7.4 and 8.3.
- **Medical copy:** every customer-facing string about results is reviewed against §5.8's copy rules. Keep the disclaimer on the landing page, in the coach emails and on the Rx screens.

---

## 12. Build phases and acceptance criteria

Build in this order. Each phase ends with `php -l` on all PHP files, `node --check assets/alaga.js`, and the phase's checks on staging. Commit at the end of each phase.

### Phase 1 — Skeleton, landing, attribution
- Plugin boots, declares HPOS + blocks compatibility, and shows a notice without WooCommerce.
- Activation creates the tables, coupons, the `mxa_doctor` role and the protected `mxa-rx` folder, and flushes the rewrite rules.
- **Accept:** `/alaga/shopee`, `/alaga/lazada`, `/alaga/tiktok` and `/alaga/` render with the brand styling. `/alaga/xyz` renders the generic page. The price table uses WooCommerce prices. The cookie is set and signed. A test order through **classic** and through **block** checkout each gets `_mxa_source=shopee` (and `_mxa_card=B12` when scanned with `?c=B12`). The source shows in the orders list with HPOS on and off.

### Phase 2 — Welcome offer and points
- **Accept:** `mxa_apply=1` auto-applies `ALAGA-SHOPEE` once. A second order with the same email **or** phone is rejected with the message, on both checkout types. Completing an order awards the correct points exactly once, even if it is completed twice. A partial refund reverses points proportionally. Redeeming creates a single-use coupon that block checkout shows and that cannot be used by another account. Cancelling restores the redeemed points. The My Account tab shows the balance and the last 10 rows.

### Phase 3 — Rx flow
- **Accept:** a COD order and a prepaid order containing Tri Active both land in `awaiting-rx`, and a manual switch to `processing` is reverted while the Rx is not approved. An Rx upload is stored in `uploads/mxa-rx`, and a direct URL request returns 403. A doctor user sees only the review queue. Approve → `processing` plus a customer email with no health data. Reject → `on-hold` plus staff notification. Grep the logs, emails and order notes for form answers: there must be no matches. Privacy export and erase cover the `_mxa_rx_*` data. Repeat orders within 180 days skip review, with an order note.

### Phase 4 — Thank-you, coach, report
- **Accept:** the Viber opt-in saves order meta and user meta. Guest → account creation links earlier orders and awards points. The coach jobs are visible in Action Scheduler at +7/30/60/90 days, opt-out stops them, and the email copy passes the copy rules. The report numbers match a manual count on staging, and the CSV export works.

### Release checklist
- README staging test list fully run on both checkout types, HPOS on and off.
- Version bumped, `.pot` regenerated, `uninstall.php` keeps data by default.

---

## 13. Next ideas (post-v1, already in CLAUDE.md)
1. **Viber Business Messages** for the 90-day coach, using `billing_phone` + `_mxa_viber_optin`. The coach sends to Viber when opted in, otherwise by email.
2. **Per-card codes** (`/alaga/shopee?c=B12`): capture is already in v1, so add the report breakdown and a card-code manager with notes about each design.
3. **Points expiry** (e.g. 12 months after the last earn, using the reserved `expire` ledger reason, with a reminder email 30 days before) and a **paginated points history** page in My Account.

---

## 14. Open questions (answer before or during Phase 1)
1. Exact welcome offer: % or fixed ₱, cap, minimum spend? Should it exclude Tri Active?
2. Earn rate and point value: is ₱20 → 1 pt, 1 pt = ₱1 (≈5% back) affordable after shipping costs?
3. Are the marketplace prices kept per platform, or is one "marketplace price" enough?
4. Doc Ryan's turnaround target (e.g. 24 h), and who refunds rejected Rx orders?
5. Which payment gateways are live (COD, GCash/Maya via which plugin)? Their "payment complete" status filters are needed for the Rx hold.
6. Should earlier marketplace customers who order direct **without** a card (no cookie) also get the welcome offer via a generic code?

---

## 15. How to build this with Claude Code

Start each phase in a fresh Claude Code session from the plugin folder (so CLAUDE.md loads) with a prompt like:

> Read CLAUDE.md and Spec.md. Implement **Phase 1** exactly as specified in §12 (sections §5.1, §5.2, §9). Ask me about anything in §14 that blocks this phase. When done, run `php -l` on every PHP file and `node --check assets/alaga.js`, update README.md with the Phase 1 staging test steps, and commit.

Then:
- "Implement Phase 2 (§5.3, §5.4, §5.5) …"
- "Implement Phase 3 (§5.7) … Pay special attention to the health-data rules in CLAUDE.md."
- "Implement Phase 4 (§5.6, §5.8, §10) …"
- Finish with `/code-review high` and `/security-review` before tagging the release.
