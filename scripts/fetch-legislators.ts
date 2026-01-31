/**
 * Fetches legislator data from the unitedstates/congress-legislators GitHub repository.
 * The source files are YAML; we parse them with js-yaml.
 * Produces:
 *   data/legislators/index.json   - summary array of all legislators
 *   data/legislators/{id}.json    - individual full profile per legislator
 */

import fs from "fs/promises";
import path from "path";
import yaml from "js-yaml";

const CURRENT_URL =
  "https://raw.githubusercontent.com/unitedstates/congress-legislators/main/legislators-current.yaml";
const HISTORICAL_URL =
  "https://raw.githubusercontent.com/unitedstates/congress-legislators/main/legislators-historical.yaml";

const DATA_DIR = path.join(process.cwd(), "data", "legislators");

// Only include historical legislators whose last term ended >= 2015-01-01
const HISTORY_CUTOFF = "2015-01-01";

interface RawLegislator {
  id: {
    bioguide: string;
    thomas?: string;
    govtrack?: number;
    opensecrets?: string;
    votesmart?: number;
    fec?: string[];
    cspan?: number;
    icpsr?: number;
    wikipedia?: string;
    ballotpedia?: string;
  };
  name: {
    first: string;
    middle?: string;
    last: string;
    suffix?: string;
    nickname?: string;
    official_full?: string;
  };
  bio: {
    birthday?: string;
    gender?: string;
    religion?: string;
  };
  terms: {
    type: "sen" | "rep";
    start: string;
    end: string;
    state: string;
    party: string;
    district?: number;
    class?: number;
    state_rank?: string;
    url?: string;
    office?: string;
    phone?: string;
    contact_form?: string;
  }[];
}

function getCongressNumber(startDate: string): number {
  const dateStr = typeof startDate === "object" ? String(startDate) : startDate;
  const year = parseInt(dateStr.split("-")[0]);
  return Math.floor((year - 1789) / 2) + 1;
}

function getPhotoUrl(bioguideId: string): string {
  const letter = bioguideId.charAt(0).toUpperCase();
  return `https://bioguide.congress.gov/bioguide/photo/${letter}/${bioguideId}.jpg`;
}

function buildOfficialFullName(name: RawLegislator["name"]): string {
  if (name.official_full) return name.official_full;
  const parts = [name.first];
  if (name.middle) parts.push(name.middle);
  parts.push(name.last);
  if (name.suffix) parts.push(name.suffix);
  return parts.join(" ");
}

function dateStr(d: string | Date | unknown): string {
  if (d instanceof Date) return d.toISOString().split("T")[0];
  return String(d);
}

async function fetchYaml<T>(url: string): Promise<T> {
  console.log(`Fetching ${url}...`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
  const text = await res.text();
  return yaml.load(text) as T;
}

async function main() {
  // Fetch both datasets
  const [current, historical] = await Promise.all([
    fetchYaml<RawLegislator[]>(CURRENT_URL),
    fetchYaml<RawLegislator[]>(HISTORICAL_URL),
  ]);

  console.log(`Current legislators: ${current.length}`);
  console.log(`Historical legislators (total): ${historical.length}`);

  // Filter historical to last 10 years
  const relevantHistorical = historical.filter((leg) => {
    const lastTerm = leg.terms[leg.terms.length - 1];
    return dateStr(lastTerm.end) >= HISTORY_CUTOFF;
  });

  console.log(`Historical legislators (since 2015): ${relevantHistorical.length}`);

  // Remove duplicates (some current members may appear in historical)
  const currentIds = new Set(current.map((l) => l.id.bioguide));

  const allLegislators = [
    ...current.map((l) => ({ raw: l, isCurrent: true })),
    ...relevantHistorical
      .filter((l) => !currentIds.has(l.id.bioguide))
      .map((l) => ({ raw: l, isCurrent: false })),
  ];

  console.log(`Total unique legislators: ${allLegislators.length}`);

  // Ensure output directory exists
  await fs.mkdir(DATA_DIR, { recursive: true });

  // Build summary index and individual files
  const summaryIndex = [];

  for (const { raw, isCurrent } of allLegislators) {
    const lastTerm = raw.terms[raw.terms.length - 1];
    const bioguideId = raw.id.bioguide;
    const officialFullName = buildOfficialFullName(raw.name);

    // Summary entry
    const summary = {
      bioguideId,
      firstName: raw.name.first,
      lastName: raw.name.last,
      officialFullName,
      party: lastTerm.party,
      state: lastTerm.state,
      district: lastTerm.type === "rep" ? lastTerm.district : undefined,
      chamber: lastTerm.type === "sen" ? "senate" : "house",
      isCurrent,
      termStart: dateStr(lastTerm.start),
      termEnd: dateStr(lastTerm.end),
      congress: getCongressNumber(dateStr(lastTerm.start)),
      photoUrl: getPhotoUrl(bioguideId),
      gender: raw.bio.gender || "Unknown",
      birthday: dateStr(raw.bio.birthday || ""),
      senateClass: lastTerm.type === "sen" ? lastTerm.class : undefined,
      stateRank: lastTerm.state_rank,
    };

    summaryIndex.push(summary);

    // Full profile
    const fullProfile = {
      bioguideId,
      ids: {
        thomas: raw.id.thomas,
        govtrack: raw.id.govtrack,
        opensecrets: raw.id.opensecrets,
        votesmart: raw.id.votesmart,
        fec: raw.id.fec,
        cspan: raw.id.cspan,
        icpsr: raw.id.icpsr,
        wikipedia: raw.id.wikipedia,
        ballotpedia: raw.id.ballotpedia,
      },
      name: {
        first: raw.name.first,
        middle: raw.name.middle,
        last: raw.name.last,
        suffix: raw.name.suffix,
        nickname: raw.name.nickname,
        officialFull: officialFullName,
      },
      bio: {
        birthday: dateStr(raw.bio.birthday || ""),
        gender: raw.bio.gender || "Unknown",
        religion: raw.bio.religion,
      },
      photoUrl: getPhotoUrl(bioguideId),
      websiteUrl: lastTerm.url,
      contactForm: lastTerm.contact_form,
      office: lastTerm.office,
      phone: lastTerm.phone,
      terms: raw.terms.map((t) => ({
        type: t.type,
        start: dateStr(t.start),
        end: dateStr(t.end),
        state: t.state,
        party: t.party,
        district: t.district,
        class: t.class,
        stateRank: t.state_rank,
        url: t.url,
        office: t.office,
        phone: t.phone,
        congress: getCongressNumber(dateStr(t.start)),
      })),
      committees: [],
      leadershipRoles: [],
      votingSummary: null,
      sponsoredBills: [],
      cosponsoredBills: [],
      keyVotes: [],
      sources: {
        bioguide: `https://bioguide.congress.gov/search/bio/${bioguideId}`,
        congressGov: `https://www.congress.gov/member/${raw.name.first.toLowerCase()}-${raw.name.last.toLowerCase()}/${bioguideId}`,
        govtrack: raw.id.govtrack
          ? `https://www.govtrack.us/congress/members/${raw.id.govtrack}`
          : undefined,
        senate:
          lastTerm.type === "sen" && isCurrent
            ? lastTerm.url
            : undefined,
        house:
          lastTerm.type === "rep" && isCurrent
            ? lastTerm.url
            : undefined,
      },
    };

    await fs.writeFile(
      path.join(DATA_DIR, `${bioguideId}.json`),
      JSON.stringify(fullProfile, null, 2)
    );
  }

  // Write summary index
  await fs.writeFile(
    path.join(DATA_DIR, "index.json"),
    JSON.stringify(summaryIndex, null, 2)
  );

  console.log(`\nWrote ${summaryIndex.length} legislator files to ${DATA_DIR}`);
  console.log(
    `  Current: ${summaryIndex.filter((s: { isCurrent: boolean }) => s.isCurrent).length}`
  );
  console.log(
    `  Historical: ${summaryIndex.filter((s: { isCurrent: boolean }) => !s.isCurrent).length}`
  );
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
