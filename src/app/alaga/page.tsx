import { AlagaLanding } from "@/components/alaga/landing";
import { sanitizeCard } from "@/lib/alaga/config";

// Generic page: /alaga
export default function AlagaPage({
  searchParams,
}: {
  searchParams: { c?: string | string[] };
}) {
  return <AlagaLanding source="alaga" card={sanitizeCard(searchParams.c)} />;
}
