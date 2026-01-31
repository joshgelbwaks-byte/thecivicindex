/**
 * Fetches committee data from the unitedstates/congress-legislators GitHub repository.
 * Enriches individual legislator JSON files with committee assignments.
 * Produces: data/committees/index.json
 */

import fs from "fs/promises";
import path from "path";
import yaml from "js-yaml";

const COMMITTEES_URL =
  "https://raw.githubusercontent.com/unitedstates/congress-legislators/main/committees-current.yaml";
const MEMBERSHIP_URL =
  "https://raw.githubusercontent.com/unitedstates/congress-legislators/main/committee-membership-current.yaml";

const DATA_DIR = path.join(process.cwd(), "data");

interface RawCommittee {
  type: "senate" | "house" | "joint";
  name: string;
  thomas_id: string;
  senate_committee_id?: string;
  house_committee_id?: string;
  subcommittees?: {
    name: string;
    thomas_id: string;
  }[];
}

interface MembershipEntry {
  name: string;
  rank: number;
  party: string;
  title?: string;
  bioguide: string;
}

async function fetchYaml<T>(url: string): Promise<T> {
  console.log(`Fetching ${url}...`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
  const text = await res.text();
  return yaml.load(text) as T;
}

async function main() {
  const [committees, membership] = await Promise.all([
    fetchYaml<RawCommittee[]>(COMMITTEES_URL),
    fetchYaml<Record<string, MembershipEntry[]>>(MEMBERSHIP_URL),
  ]);

  console.log(`Committees: ${committees.length}`);
  console.log(`Membership keys: ${Object.keys(membership).length}`);

  // Build committee name lookup
  const committeeLookup: Record<string, { name: string; chamber: string }> = {};
  for (const c of committees) {
    committeeLookup[c.thomas_id] = { name: c.name, chamber: c.type };
    if (c.subcommittees) {
      for (const sub of c.subcommittees) {
        committeeLookup[`${c.thomas_id}${sub.thomas_id}`] = {
          name: `${c.name} - ${sub.name}`,
          chamber: c.type,
        };
      }
    }
  }

  // Build per-legislator committee assignments
  const legislatorCommittees: Record<
    string,
    { committeeId: string; committeeName: string; role: string; chamber: string }[]
  > = {};

  for (const [committeeId, members] of Object.entries(membership)) {
    const committeeInfo = committeeLookup[committeeId];
    if (!committeeInfo) continue;

    for (const member of members) {
      if (!legislatorCommittees[member.bioguide]) {
        legislatorCommittees[member.bioguide] = [];
      }
      legislatorCommittees[member.bioguide].push({
        committeeId,
        committeeName: committeeInfo.name,
        role: member.title || "Member",
        chamber: committeeInfo.chamber,
      });
    }
  }

  // Write committees index
  const committeeIndex = committees.map((c) => ({
    id: c.thomas_id,
    name: c.name,
    type: c.type,
    members: (membership[c.thomas_id] || []).map((m) => ({
      bioguideId: m.bioguide,
      name: m.name,
      party: m.party,
      role: m.title || "Member",
      rank: m.rank,
    })),
  }));

  await fs.mkdir(path.join(DATA_DIR, "committees"), { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, "committees", "index.json"),
    JSON.stringify(committeeIndex, null, 2)
  );

  // Enrich legislator files with committee data
  const legislatorDir = path.join(DATA_DIR, "legislators");
  let enriched = 0;

  for (const [bioguideId, comms] of Object.entries(legislatorCommittees)) {
    const filePath = path.join(legislatorDir, `${bioguideId}.json`);
    try {
      const raw = await fs.readFile(filePath, "utf-8");
      const data = JSON.parse(raw);
      data.committees = comms;
      await fs.writeFile(filePath, JSON.stringify(data, null, 2));
      enriched++;
    } catch {
      // Legislator file may not exist (e.g. historical member not in our cutoff)
    }
  }

  console.log(`\nWrote committee index with ${committeeIndex.length} committees`);
  console.log(`Enriched ${enriched} legislator files with committee data`);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
