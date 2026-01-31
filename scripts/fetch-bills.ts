/**
 * Fetches sponsored legislation data from the Congress.gov API.
 * Requires a Congress.gov API key in the CONGRESS_API_KEY environment variable.
 * Sign up free at: https://api.data.gov/signup/
 *
 * If no API key is available, this script will skip gracefully.
 *
 * Enriches individual legislator JSON files with sponsored bills.
 * Produces: data/bills/sponsored/{bioguideId}.json
 */

import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const API_BASE = "https://api.congress.gov/v3";

// Rate limiting: Congress.gov allows 5000 requests/hour
const RATE_LIMIT_MS = 800; // ~4500 req/hour with some margin

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface CongressBill {
  congress: number;
  latestAction: {
    actionDate: string;
    text: string;
  };
  number: string;
  title: string;
  type: string;
  url: string;
  introducedDate?: string;
}

async function fetchBillsForMember(
  bioguideId: string,
  apiKey: string
): Promise<CongressBill[]> {
  const url = `${API_BASE}/member/${bioguideId}/sponsored-legislation?limit=20&api_key=${apiKey}&format=json`;

  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 429) {
      console.log("  Rate limited, waiting 60 seconds...");
      await sleep(60000);
      return fetchBillsForMember(bioguideId, apiKey);
    }
    console.error(`  Failed to fetch bills for ${bioguideId}: ${res.status}`);
    return [];
  }

  const data = await res.json();
  return data.sponsoredLegislation || [];
}

async function main() {
  const apiKey = process.env.CONGRESS_API_KEY;

  if (!apiKey) {
    console.log(
      "No CONGRESS_API_KEY environment variable found.\n" +
        "To fetch bill data, sign up for a free API key at:\n" +
        "  https://api.data.gov/signup/\n" +
        "Then run: CONGRESS_API_KEY=your_key npx tsx scripts/fetch-bills.ts\n\n" +
        "Skipping bill fetch. The site will work without bill data."
    );
    return;
  }

  // Load current legislators only (skip historical to reduce API calls)
  const indexRaw = await fs.readFile(
    path.join(DATA_DIR, "legislators", "index.json"),
    "utf-8"
  );
  const legislators: { bioguideId: string; isCurrent: boolean; officialFullName: string }[] =
    JSON.parse(indexRaw);

  const currentLegislators = legislators.filter((l) => l.isCurrent);
  console.log(`Fetching bills for ${currentLegislators.length} current legislators`);

  const billsDir = path.join(DATA_DIR, "bills", "sponsored");
  await fs.mkdir(billsDir, { recursive: true });

  const legislatorDir = path.join(DATA_DIR, "legislators");
  let processed = 0;

  for (const leg of currentLegislators) {
    processed++;
    if (processed % 50 === 0) {
      console.log(`  Progress: ${processed}/${currentLegislators.length}`);
    }

    const bills = await fetchBillsForMember(leg.bioguideId, apiKey);
    await sleep(RATE_LIMIT_MS);

    const formattedBills = bills
      .filter((b) => b.type && b.number)
      .map((b) => ({
        billId: `${b.type.toLowerCase()}${b.number}-${b.congress}`,
        title: b.title,
        introducedDate: b.introducedDate || "",
        latestAction: b.latestAction?.text || "",
        latestActionDate: b.latestAction?.actionDate || "",
        congress: b.congress,
        type: b.type.toLowerCase(),
        number: parseInt(b.number),
        url: `https://www.congress.gov/bill/${b.congress}th-congress/${
          b.type.toLowerCase().startsWith("s") ? "senate" : "house"
        }-bill/${b.number}`,
      }));

    // Write bills file
    await fs.writeFile(
      path.join(billsDir, `${leg.bioguideId}.json`),
      JSON.stringify(formattedBills, null, 2)
    );

    // Enrich legislator profile
    const filePath = path.join(legislatorDir, `${leg.bioguideId}.json`);
    try {
      const raw = await fs.readFile(filePath, "utf-8");
      const data = JSON.parse(raw);
      data.sponsoredBills = formattedBills;
      await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    } catch {
      // File might not exist
    }
  }

  console.log(`\nProcessed bills for ${processed} legislators`);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
