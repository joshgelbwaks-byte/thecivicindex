import { getLegislator, getLegislatorIndex } from "@/lib/data";
import { PoliticianProfile } from "@/components/politician/politician-profile";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const index = await getLegislatorIndex();
  return index.map((l) => ({ bioguideId: l.bioguideId }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ bioguideId: string }>;
}) {
  const { bioguideId } = await params;
  const legislator = await getLegislator(bioguideId);
  if (!legislator) return { title: "Not Found" };

  const lastTerm = legislator.terms[legislator.terms.length - 1];
  const chamber = lastTerm.type === "sen" ? "Senator" : "Representative";

  return {
    title: `${legislator.name.officialFull} — The Civic Index`,
    description: `${chamber} (${lastTerm.party} - ${lastTerm.state}). View voting records, committee assignments, and political involvement.`,
  };
}

export default async function PoliticianPage({
  params,
}: {
  params: Promise<{ bioguideId: string }>;
}) {
  const { bioguideId } = await params;
  const legislator = await getLegislator(bioguideId);

  if (!legislator) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <PoliticianProfile legislator={legislator} />
    </div>
  );
}
