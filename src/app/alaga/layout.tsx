import type { Metadata, Viewport } from "next";

// Public ALAGA pages (QR codes on marketplace parcel inserts). No login.
export const metadata: Metadata = {
  title: { absolute: "ALAGA by MINOXIPLUS: Mas mura dito" },
  description:
    "Same authentic MINOXIPLUS products, better prices when you order direct on minoxiplus.com.",
  robots: { index: false, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0A1A3A",
};

export default function AlagaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Playfair+Display:wght@800;900&display=swap"
      />
      {children}
    </>
  );
}
