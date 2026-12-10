import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Domains that serve ONLY the ALAGA pages, e.g. alaga.minoxiplus.com.
// On these, /shopee shows /alaga/shopee and / shows /alaga. The Ops Hub
// (login, dashboard, orders…) is never reachable from them.
const ALAGA_HOSTS = (process.env.ALAGA_HOSTS || "alaga.minoxiplus.com")
  .split(",")
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();

  if (ALAGA_HOSTS.includes(host)) {
    if (path === "/alaga" || path.startsWith("/alaga/")) {
      return NextResponse.next();
    }
    const url = request.nextUrl.clone();
    url.pathname = path === "/" ? "/alaga" : `/alaga${path}`;
    return NextResponse.rewrite(url);
  }

  // Public ALAGA landing pages (parcel insert QR codes): no login, no session.
  if (path === "/alaga" || path.startsWith("/alaga/")) {
    return NextResponse.next();
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    // Run on everything except static assets + the Next internals.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
