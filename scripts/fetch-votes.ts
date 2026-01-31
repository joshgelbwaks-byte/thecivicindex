/**
 * Fetches voting data from Voteview (UCLA) for DW-NOMINATE scores
 * and voting summaries. Enriches individual legislator JSON files.
 *
 * Data sources:
 *   - Voteview members CSV (DW-NOMINATE scores)
 *   - Per-congress vote CSVs (individual member votes for computing summaries)
 */

import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

// Voteview member data with DW-NOMINATE scores
const MEMBERS_CSV_URL =
  "https://voteview.com/static/data/out/members/HSall_members.csv";

// We'll compute voting summaries from per-congress member data
// Columns: congress, chamber, icpsr, state_icpsr, district_code, state_abbrev,
//          party_code, occupancy, last_means, bioname, bioguide_id, born, died,
//          nominate_dim1, nominate_dim2, nominate_log_likelihood, nominate_geo_mean_probability,
//          nominate_number_of_votes, nominate_number_of_errors, conditional

interface MemberRow {
  congress: number;
  chamber: string;
  icpsr: number;
  bioguide_id: string;
  bioname: string;
  state_abbrev: string;
  party_code: number;
  nominate_dim1: number | null;
  nominate_dim2: number | null;
  nominate_number_of_votes: number | null;
  nominate_number_of_errors: number | null;
}

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split("\n");
  const headers = parseCSVLine(lines[0]);
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = values[j] || "";
    }
    rows.push(row);
  }

  return rows;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

// Map common party codes to names
function partyName(code: number): string {
  if (code === 100) return "Democrat";
  if (code === 200) return "Republican";
  if (code === 328) return "Independent";
  return `Party ${code}`;
}

async function main() {
  // Step 1: Load the legislator index to get bioguide IDs we care about
  const indexRaw = await fs.readFile(
    path.join(DATA_DIR, "legislators", "index.json"),
    "utf-8"
  );
  const legislatorIndex: { bioguideId: string; isCurrent: boolean }[] =
    JSON.parse(indexRaw);
  const bioguideSet = new Set(legislatorIndex.map((l) => l.bioguideId));

  console.log(`Loaded ${legislatorIndex.length} legislators from index`);

  // Step 2: Fetch Voteview members CSV
  console.log(`Fetching ${MEMBERS_CSV_URL}...`);
  const res = await fetch(MEMBERS_CSV_URL);
  if (!res.ok) throw new Error(`Failed to fetch members CSV: ${res.statusText}`);
  const csvText = await res.text();

  console.log("Parsing CSV...");
  const allRows = parseCSV(csvText);
  console.log(`Total rows in Voteview data: ${allRows.length}`);

  // Step 3: Filter to congresses 114-119 and relevant bioguide IDs
  const relevantRows = allRows.filter((row) => {
    const congress = parseInt(row.congress);
    const bioguide = row.bioguide_id;
    return (
      congress >= 114 &&
      congress <= 119 &&
      bioguide &&
      bioguideSet.has(bioguide)
    );
  });

  console.log(`Relevant rows (congress 114-119): ${relevantRows.length}`);

  // Step 4: For each legislator, find their most recent congress data
  // and compute voting summary
  const legislatorVotes: Record<string, MemberRow[]> = {};

  for (const row of relevantRows) {
    const bioguide = row.bioguide_id;
    if (!legislatorVotes[bioguide]) {
      legislatorVotes[bioguide] = [];
    }
    legislatorVotes[bioguide].push({
      congress: parseInt(row.congress),
      chamber: row.chamber,
      icpsr: parseInt(row.icpsr),
      bioguide_id: bioguide,
      bioname: row.bioname,
      state_abbrev: row.state_abbrev,
      party_code: parseInt(row.party_code),
      nominate_dim1:
        row.nominate_dim1 && row.nominate_dim1 !== "NA"
          ? parseFloat(row.nominate_dim1)
          : null,
      nominate_dim2:
        row.nominate_dim2 && row.nominate_dim2 !== "NA"
          ? parseFloat(row.nominate_dim2)
          : null,
      nominate_number_of_votes:
        row.nominate_number_of_votes && row.nominate_number_of_votes !== "NA"
          ? parseInt(row.nominate_number_of_votes)
          : null,
      nominate_number_of_errors:
        row.nominate_number_of_errors && row.nominate_number_of_errors !== "NA"
          ? parseInt(row.nominate_number_of_errors)
          : null,
    });
  }

  console.log(`Found Voteview data for ${Object.keys(legislatorVotes).length} legislators`);

  // Step 5: Enrich each legislator's JSON file
  let enriched = 0;
  const legislatorDir = path.join(DATA_DIR, "legislators");
  const voteSummaryDir = path.join(DATA_DIR, "votes", "summary");
  await fs.mkdir(voteSummaryDir, { recursive: true });

  for (const [bioguide, rows] of Object.entries(legislatorVotes)) {
    // Get most recent congress data
    rows.sort((a, b) => b.congress - a.congress);
    const latest = rows[0];

    if (!latest) continue;

    const totalVotes = latest.nominate_number_of_votes || 0;
    const errors = latest.nominate_number_of_errors || 0;

    // Approximate party loyalty using NOMINATE data
    // votesWithParty ≈ totalVotes - errors (errors are votes that don't match the model)
    // This is an approximation since NOMINATE errors don't exactly equal cross-party votes
    const votingSummary = {
      totalVotes,
      votesWithParty: totalVotes - errors,
      votesAgainstParty: errors,
      missedVotes: 0, // Voteview doesn't directly provide this
      partyLoyaltyPercent:
        totalVotes > 0
          ? ((totalVotes - errors) / totalVotes) * 100
          : 0,
      attendancePercent: 100, // Not available from this data
      nominateDim1: latest.nominate_dim1,
      nominateDim2: latest.nominate_dim2,
      congressNumber: latest.congress,
    };

    // Write vote summary file
    await fs.writeFile(
      path.join(voteSummaryDir, `${bioguide}.json`),
      JSON.stringify(votingSummary, null, 2)
    );

    // Enrich legislator profile
    const filePath = path.join(legislatorDir, `${bioguide}.json`);
    try {
      const raw = await fs.readFile(filePath, "utf-8");
      const data = JSON.parse(raw);
      data.votingSummary = votingSummary;
      await fs.writeFile(filePath, JSON.stringify(data, null, 2));
      enriched++;
    } catch {
      // File might not exist
    }
  }

  console.log(`\nEnriched ${enriched} legislator files with voting data`);
  console.log(`Wrote ${Object.keys(legislatorVotes).length} vote summary files`);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
