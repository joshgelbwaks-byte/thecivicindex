/**
 * Fetches individual roll call vote data from Voteview (UCLA).
 * No API key needed — uses public CSV downloads.
 *
 * Downloads rollcall metadata + member vote CSVs for congresses 118-119,
 * joins member votes to rollcall metadata via ICPSR IDs,
 * maps cast_code to Yea/Nay/Present/Not Voting,
 * builds KeyVote[] objects, limits to 50 most recent per legislator,
 * and writes to data/votes/key-votes/{bioguideId}.json + enriches legislator JSON.
 */

import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const CONGRESSES = [118, 119];

interface RollcallRow {
  congress: number;
  chamber: string; // "House" or "Senate"
  rollnumber: number;
  date: string;
  bill_number?: string;
  vote_question: string;
  vote_desc: string;
  vote_result: string;
  yea_count: number;
  nay_count: number;
  dtl_desc?: string;
}

interface VoteRow {
  icpsr: number;
  rollnumber: number;
  congress: number;
  chamber: string;
  cast_code: number;
}

interface KeyVote {
  congress: number;
  chamber: "senate" | "house";
  rollNumber: number;
  date: string;
  question: string;
  billId?: string;
  billTitle?: string;
  result: string;
  memberVote: string;
  yeas: number;
  nays: number;
  url: string;
}

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        fields.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
  }
  fields.push(current.trim());
  return fields;
}

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]);
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    const row: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = values[j] || "";
    }
    rows.push(row);
  }
  return rows;
}

function mapCastCode(code: number): string {
  switch (code) {
    case 1:
      return "Yea";
    case 2:
      return "Yea"; // Paired Yea
    case 3:
      return "Yea"; // Announced Yea
    case 4:
      return "Nay"; // Announced Nay
    case 5:
      return "Nay"; // Paired Nay
    case 6:
      return "Nay";
    case 7:
      return "Present";
    case 8:
      return "Present"; // Present (some)
    case 9:
      return "Not Voting";
    case 0:
      return "Not Voting";
    default:
      return "Not Voting";
  }
}

function chamberPrefix(chamber: string): string {
  return chamber === "Senate" || chamber === "senate" ? "S" : "H";
}

function chamberKey(chamber: string): "senate" | "house" {
  return chamber === "Senate" || chamber === "senate" ? "senate" : "house";
}

function buildVoteUrl(
  chamber: "senate" | "house",
  congress: number,
  rollNumber: number
): string {
  if (chamber === "senate") {
    // Senate votes: senate.gov
    const session = 1; // simplified — most votes in session 1
    return `https://www.senate.gov/legislative/LIS/roll_call_votes/vote${congress}${session}/vote_${congress}_${session}_${String(rollNumber).padStart(5, "0")}.htm`;
  }
  // House votes: clerk.house.gov
  return `https://clerk.house.gov/Votes/${congress}?CongressNum=${congress}&RollCallNum=${rollNumber}`;
}

async function fetchCsv(url: string): Promise<string> {
  console.log(`  Fetching ${url}`);
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`  Failed to fetch ${url}: ${res.status}`);
    return "";
  }
  return await res.text();
}

async function main() {
  // Build ICPSR -> bioguideId map from legislator data
  const indexRaw = await fs.readFile(
    path.join(DATA_DIR, "legislators", "index.json"),
    "utf-8"
  );
  const legislators: { bioguideId: string; isCurrent: boolean }[] =
    JSON.parse(indexRaw);
  const currentLegislators = legislators.filter((l) => l.isCurrent);

  console.log(`Building ICPSR map for ${currentLegislators.length} current legislators`);

  const icpsrToBioguide = new Map<number, string>();
  const bioguideToIcpsr = new Map<string, number>();
  const legislatorDir = path.join(DATA_DIR, "legislators");

  for (const leg of currentLegislators) {
    try {
      const raw = await fs.readFile(
        path.join(legislatorDir, `${leg.bioguideId}.json`),
        "utf-8"
      );
      const data = JSON.parse(raw);
      if (data.ids?.icpsr) {
        icpsrToBioguide.set(data.ids.icpsr, leg.bioguideId);
        bioguideToIcpsr.set(leg.bioguideId, data.ids.icpsr);
      }
    } catch {
      // skip
    }
  }

  console.log(`Found ${icpsrToBioguide.size} legislators with ICPSR IDs`);

  // Fetch rollcall + vote CSVs for each congress/chamber
  // Map: "congress-chamber-rollnumber" -> RollcallRow
  const rollcallMap = new Map<string, RollcallRow>();
  // Map: icpsr -> VoteRow[]
  const memberVotes = new Map<number, VoteRow[]>();

  for (const congress of CONGRESSES) {
    for (const chamber of ["H", "S"]) {
      const chamberName = chamber === "S" ? "Senate" : "House";

      // Fetch rollcall metadata
      const rollcallUrl = `https://voteview.com/static/data/out/rollcalls/${chamber}${congress}_rollcalls.csv`;
      const rollcallText = await fetchCsv(rollcallUrl);
      if (!rollcallText) continue;

      const rollcallRows = parseCsv(rollcallText);
      console.log(
        `  Parsed ${rollcallRows.length} rollcalls for ${chamberName} ${congress}`
      );

      for (const row of rollcallRows) {
        const key = `${congress}-${chamberName}-${row.rollnumber}`;
        rollcallMap.set(key, {
          congress,
          chamber: chamberName,
          rollnumber: parseInt(row.rollnumber),
          date: row.date || "",
          bill_number: row.bill_number || undefined,
          vote_question: row.vote_question || "",
          vote_desc: row.vote_desc || "",
          vote_result: row.vote_result || "",
          yea_count: parseInt(row.yea_count) || 0,
          nay_count: parseInt(row.nay_count) || 0,
          dtl_desc: row.dtl_desc || undefined,
        });
      }

      // Fetch member votes
      const votesUrl = `https://voteview.com/static/data/out/votes/${chamber}${congress}_votes.csv`;
      const votesText = await fetchCsv(votesUrl);
      if (!votesText) continue;

      const voteRows = parseCsv(votesText);
      console.log(
        `  Parsed ${voteRows.length} individual votes for ${chamberName} ${congress}`
      );

      for (const row of voteRows) {
        const icpsr = parseInt(row.icpsr);
        if (!icpsrToBioguide.has(icpsr)) continue; // skip non-current

        const vote: VoteRow = {
          icpsr,
          rollnumber: parseInt(row.rollnumber),
          congress,
          chamber: chamberName,
          cast_code: parseInt(row.cast_code),
        };

        if (!memberVotes.has(icpsr)) {
          memberVotes.set(icpsr, []);
        }
        memberVotes.get(icpsr)!.push(vote);
      }
    }
  }

  console.log(`\nBuilding key votes for ${memberVotes.size} members`);

  const keyVotesDir = path.join(DATA_DIR, "votes", "key-votes");
  await fs.mkdir(keyVotesDir, { recursive: true });

  let processed = 0;

  for (const [icpsr, votes] of memberVotes) {
    const bioguideId = icpsrToBioguide.get(icpsr);
    if (!bioguideId) continue;

    processed++;
    if (processed % 100 === 0) {
      console.log(`  Progress: ${processed}/${memberVotes.size}`);
    }

    // Sort by date descending, limit to 50
    const keyVotes: KeyVote[] = [];
    for (const vote of votes) {
      const key = `${vote.congress}-${vote.chamber}-${vote.rollnumber}`;
      const rc = rollcallMap.get(key);
      if (!rc) continue;

      const ch = chamberKey(vote.chamber);
      keyVotes.push({
        congress: vote.congress,
        chamber: ch,
        rollNumber: vote.rollnumber,
        date: rc.date,
        question: rc.vote_question || "Vote",
        billId: rc.bill_number || undefined,
        billTitle: rc.vote_desc || rc.dtl_desc || undefined,
        result: rc.vote_result || "Unknown",
        memberVote: mapCastCode(vote.cast_code),
        yeas: rc.yea_count,
        nays: rc.nay_count,
        url: buildVoteUrl(ch, vote.congress, vote.rollnumber),
      });
    }

    // Sort by date descending then by rollnumber descending
    keyVotes.sort((a, b) => {
      const dateDiff = b.date.localeCompare(a.date);
      if (dateDiff !== 0) return dateDiff;
      return b.rollNumber - a.rollNumber;
    });

    const limited = keyVotes.slice(0, 50);

    // Write key votes file
    await fs.writeFile(
      path.join(keyVotesDir, `${bioguideId}.json`),
      JSON.stringify(limited, null, 2)
    );

    // Enrich legislator JSON
    const filePath = path.join(legislatorDir, `${bioguideId}.json`);
    try {
      const raw = await fs.readFile(filePath, "utf-8");
      const data = JSON.parse(raw);
      data.keyVotes = limited;
      await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    } catch {
      // File might not exist
    }
  }

  console.log(`\nDone! Processed key votes for ${processed} legislators`);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
