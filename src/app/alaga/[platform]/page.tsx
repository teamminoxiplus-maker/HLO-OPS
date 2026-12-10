import { AlagaLanding } from "@/components/alaga/landing";
import { sanitizeCard, sourceFromParam } from "@/lib/alaga/config";

// /alaga/shopee, /alaga/lazada, /alaga/tiktok (?c=B12 for card codes).
// Unknown platforms show the generic page instead of a 404.
export default function AlagaPlatformPage({
  params,
  searchParams,
}: {
  params: { platform: string };
  searchParams: { c?: string | string[] };
}) {
  return (
    <AlagaLanding
      source={sourceFromParam(params.platform)}
      card={sanitizeCard(searchParams.c)}
    />
  );
}
