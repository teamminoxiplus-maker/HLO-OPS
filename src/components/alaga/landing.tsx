import type { ReactNode } from "react";
import {
  DISCLAIMER,
  DOCTOR,
  HEADLINES,
  PRODUCTS,
  SHOP_URL,
  SUBHEAD,
  WELCOME,
  sourceLabel,
  type Source,
} from "@/lib/alaga/config";
import { formatPeso, getShopProducts, type ShopProduct } from "@/lib/alaga/woo";
import { shopLink } from "@/lib/alaga/links";
import { CopyCode } from "./copy-code";

/** "Text *gold* text" → React nodes with the starred part in gold. No HTML injection. */
function Headline({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="text-mxa-gold">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Section({
  id,
  className = "",
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`scroll-mt-6 px-5 py-14 md:py-20 ${className}`}>
      <div className="mx-auto w-full max-w-5xl">{children}</div>
    </section>
  );
}

function H2({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <h2
      className={`font-playfair text-3xl font-extrabold leading-tight md:text-4xl ${light ? "text-mxa-ivory" : "text-mxa-navy"}`}
    >
      {children}
    </h2>
  );
}

const btn =
  "inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 text-center font-bold transition hover:-translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mxa-gold";

type Row = { product: ShopProduct; label: string; market: number };

export async function AlagaLanding({ source, card }: { source: Source; card: string }) {
  const shopProducts = await getShopProducts(PRODUCTS.map((p) => p.id));
  const items = shopProducts.map((product) => ({
    product,
    config: PRODUCTS.find((p) => p.id === product.id)!,
  }));

  // Comparison: the generic page uses the LOWEST marketplace price, so savings are never overstated.
  const rows: Row[] = items
    .map(({ product, config }) => {
      const prices =
        source === "alaga"
          ? Object.values(config.marketplace).filter((n): n is number => !!n && n > 0)
          : [config.marketplace[source]].filter((n): n is number => !!n && n > 0);
      return { product, label: config.label, market: prices.length ? Math.min(...prices) : 0 };
    })
    .filter((r) => r.product.price > 0 && r.market > r.product.price);

  const code = WELCOME.codes[source];
  const welcomeText = `${WELCOME.percent}% off your first order${WELCOME.maxPesos ? ` (up to ${formatPeso(WELCOME.maxPesos)})` : ""}`;
  const shopHome = shopLink("/shop/", source, card);
  const label = sourceLabel(source);

  const faq: { q: string; a: string }[] = [
    {
      q: "Is this the same product I bought on Shopee, Lazada or TikTok Shop?",
      a: "Yes. Same MINOXIPLUS products and packaging, shipped directly by Happy Life Organics Philippines Inc.",
    },
    ...(WELCOME.enabled
      ? [
          {
            q: "How do I use my welcome code?",
            a: `Choose your products on minoxiplus.com, then enter ${code} in the coupon field at checkout. One use per customer.`,
          },
        ]
      : []),
    {
      q: "Is it authentic?",
      a: "Every order on minoxiplus.com ships straight from Happy Life Organics Philippines Inc., the maker of MINOXIPLUS.",
    },
    {
      q: "How long before I see results?",
      a: "Many users notice changes after 3 to 6 months of consistent use. Results vary from person to person. Some shedding in the first weeks can happen.",
    },
    {
      q: "Do you offer cash on delivery?",
      a: "We ship nationwide. The payment options for your address, including cash on delivery where offered, are shown at checkout.",
    },
  ];

  return (
    <main className="bg-mxa-ivory font-inter text-[#1c2233] antialiased">
      {/* Hero */}
      <section className="relative overflow-hidden bg-mxa-navy px-5 pb-16 pt-12 md:pb-24 md:pt-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(31,69,168,0.55),transparent_55%),radial-gradient(circle_at_10%_100%,rgba(217,180,90,0.18),transparent_45%)]"
        />
        <div className="relative mx-auto w-full max-w-5xl">
          <a href={shopLink("/", source, card)} className="inline-block" aria-label="Minoxiplus home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/alaga/minoxiplus-logo.webp" alt="Minoxiplus" width={900} height={279} className="h-12 w-auto md:h-16" />
          </a>
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-mxa-gold-light">
            ALAGA by MINOXIPLUS
          </p>
          <h1 className="mt-3 max-w-3xl font-playfair text-4xl font-black leading-[1.1] text-mxa-ivory md:text-6xl">
            <Headline text={HEADLINES[source]} />
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-mxa-ivory/85">{SUBHEAD}</p>

          {WELCOME.enabled && (
            <div className="mt-8 rounded-2xl border border-mxa-gold/30 bg-white/5 p-5 md:max-w-xl">
              <p className="text-sm font-semibold text-mxa-gold-light">Your welcome gift: {welcomeText}</p>
              <div className="mt-3">
                <CopyCode code={code} />
              </div>
              <p className="mt-3 text-sm text-mxa-ivory/70">Enter this code at checkout on minoxiplus.com.</p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#products" className={`${btn} bg-mxa-gold text-mxa-navy hover:bg-mxa-gold-light`}>
              {WELCOME.enabled ? `Shop with ${WELCOME.percent}% off` : "Shop now"}
            </a>
            {rows.length > 0 && (
              <a href="#compare" className={`${btn} border-2 border-mxa-gold-light/60 text-mxa-gold-light hover:bg-mxa-gold-light/10`}>
                See how much you save
              </a>
            )}
          </div>
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-mxa-gold via-mxa-gold-light to-mxa-gold" />
      </section>

      {/* Price comparison */}
      {rows.length > 0 && (
        <Section id="compare">
          <H2>Same product. Mas mura dito.</H2>
          <p className="mb-7 mt-2 text-[#5a6275]">
            Today&apos;s prices on minoxiplus.com{WELCOME.enabled ? ", before your welcome discount" : ""}.
          </p>
          <div className="overflow-hidden rounded-2xl border border-[#e7dfd0] bg-white">
            <div className="hidden grid-cols-4 gap-4 bg-mxa-navy px-5 py-3 text-xs font-bold uppercase tracking-wider text-mxa-gold-light sm:grid">
              <span>Product</span>
              <span>{label} price</span>
              <span>minoxiplus.com</span>
              <span>You save</span>
            </div>
            <ul>
              {rows.map((r) => (
                <li key={r.product.id} className="grid gap-1 border-b border-[#e7dfd0] px-5 py-4 last:border-b-0 sm:grid-cols-4 sm:items-center sm:gap-4">
                  <span className="font-semibold text-mxa-navy">{r.label}</span>
                  <span className="flex justify-between text-[#5a6275] sm:block">
                    <span className="sm:hidden">{label} price</span>
                    <s>{formatPeso(r.market)}</s>
                  </span>
                  <span className="flex justify-between sm:block">
                    <span className="text-[#5a6275] sm:hidden">minoxiplus.com</span>
                    <strong className="text-lg text-mxa-blue">{formatPeso(r.product.price)}</strong>
                  </span>
                  <span className="flex justify-between font-bold text-[#1b7a3d] sm:block">
                    <span className="font-normal text-[#5a6275] sm:hidden">You save</span>
                    {formatPeso(r.market - r.product.price)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {/* Benefits */}
      <Section className={rows.length > 0 ? "border-t border-[#e7dfd0]" : ""}>
        <H2>Bakit dito na bumili?</H2>
        <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ...(WELCOME.enabled ? [{ t: "Welcome discount", d: `${welcomeText}.` }] : []),
            { t: "Better prices", d: "Order direct and skip the marketplace mark-up." },
            { t: "Direct from the maker", d: "Shipped by Happy Life Organics Philippines Inc. Authentic, every time." },
            { t: "Doctor-supported", d: `Partner physician: ${DOCTOR.name}.` },
          ].map((b) => (
            <li key={b.t} className="rounded-2xl border border-[#e7dfd0] bg-white p-6">
              <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-mxa-navy font-playfair text-xl font-black text-mxa-gold">
                ✓
              </span>
              <h3 className="mt-4 text-lg font-bold text-mxa-navy">{b.t}</h3>
              <p className="mt-1 text-[#5a6275]">{b.d}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Products */}
      <Section id="products" className="border-t border-[#e7dfd0]">
        <H2>Order direct</H2>
        {WELCOME.enabled && (
          <p className="mt-2 text-[#5a6275]">
            Use code <strong className="font-mono text-mxa-navy">{code}</strong> at checkout for {welcomeText}.
          </p>
        )}
        {items.length > 0 ? (
          <ul className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3">
            {items.map(({ product, config }) => {
              const href = shopLink(product.permalink, source, card);
              return (
                <li key={product.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#e7dfd0] bg-white">
                  <a href={href} tabIndex={-1} aria-hidden className="block aspect-square bg-[#f4efe6]">
                    {product.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.image.src} alt={product.image.alt || config.label} loading="lazy" className="h-full w-full object-cover" />
                    )}
                  </a>
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    {config.rx && (
                      <span className="self-start rounded-full bg-mxa-gold-light px-2.5 py-0.5 text-xs font-bold text-mxa-navy">
                        Men only · Doctor-guided
                      </span>
                    )}
                    <h3 className="font-bold leading-snug text-mxa-navy">
                      <a href={href}>{config.label}</a>
                    </h3>
                    <p className="mb-auto pb-2 text-lg font-bold text-mxa-blue">
                      {product.regularPrice > product.price && (
                        <s className="mr-2 text-sm font-normal text-[#5a6275]">{formatPeso(product.regularPrice)}</s>
                      )}
                      {formatPeso(product.price)}
                    </p>
                    <a href={href} className={`${btn} w-full bg-mxa-blue text-white hover:bg-mxa-navy`}>
                      {product.inStock ? "Buy now" : "View product"}
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-7 rounded-2xl border border-[#e7dfd0] bg-white p-6">
            <p className="text-[#5a6275]">See all MINOXIPLUS products and today&apos;s prices on our website.</p>
            <a href={shopHome} className={`${btn} mt-4 bg-mxa-blue text-white hover:bg-mxa-navy`}>
              Go to minoxiplus.com
            </a>
          </div>
        )}
        <p className="mt-6 text-sm">
          <a href={shopHome} className="font-semibold text-mxa-blue underline underline-offset-4">
            See all products on minoxiplus.com →
          </a>
        </p>
      </Section>

      {/* Doctor */}
      <Section className="bg-white">
        <div className="flex flex-wrap items-center gap-7">
          <span aria-hidden className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-4 border-mxa-gold bg-mxa-navy font-playfair text-3xl font-black text-mxa-gold-light">
            DR
          </span>
          <div className="min-w-[260px] flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-mxa-blue">Doctor-supported</p>
            <H2>{DOCTOR.name}</H2>
            <p className="mt-1 font-semibold text-mxa-blue">{DOCTOR.role}</p>
            <p className="mt-3 text-[#5a6275]">{DOCTOR.message}</p>
          </div>
        </div>
      </Section>

      {/* FAQ */}
      <Section className="border-t border-[#e7dfd0]">
        <div className="mx-auto max-w-3xl">
          <H2>Mga madalas itanong</H2>
          <div className="mt-6 space-y-3">
            {faq.map((item) => (
              <details key={item.q} className="group rounded-2xl border border-[#e7dfd0] bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold text-mxa-navy [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span aria-hidden className="text-2xl font-normal text-mxa-blue transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="px-5 pb-5 text-[#5a6275]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      {/* Final CTA + disclaimer */}
      <section className="bg-mxa-navy px-5 py-14 text-center">
        <H2 light>Handa ka na?</H2>
        <a href="#products" className={`${btn} mt-6 bg-mxa-gold text-mxa-navy hover:bg-mxa-gold-light`}>
          {WELCOME.enabled ? `Shop with ${WELCOME.percent}% off` : "Shop now"}
        </a>
      </section>
      <footer className="border-t border-mxa-gold-light/20 bg-mxa-navy px-5 pb-10 pt-6">
        <div className="mx-auto max-w-5xl space-y-3 text-xs leading-relaxed text-mxa-ivory/70">
          <p>{DISCLAIMER}</p>
          <p>
            MINOXIPLUS by Happy Life Organics Philippines Inc. ·{" "}
            <a href={shopLink("/", source, card)} className="underline underline-offset-2">
              {SHOP_URL.replace(/^https?:\/\//, "")}
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}
