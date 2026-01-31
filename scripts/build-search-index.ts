/**
 * Builds a lightweight search index from the legislator summary data.
 * Produces: data/search-index.json
 */

import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

async function main() {
  const raw = await fs.readFile(
    path.join(DATA_DIR, "legislators", "index.json"),
    "utf-8"
  );
  const legislators = JSON.parse(raw);

  const searchIndex = legislators.map(
    (l: {
      bioguideId: string;
      officialFullName: string;
      state: string;
      party: string;
      chamber: string;
      district?: number;
      isCurrent: boolean;
    }) => ({
      id: l.bioguideId,
      n: l.officialFullName,
      s: l.state,
      p: l.party,
      c: l.chamber === "senate" ? "S" : "H",
      d: l.district,
      cur: l.isCurrent,
    })
  );

  await fs.writeFile(
    path.join(DATA_DIR, "search-index.json"),
    JSON.stringify(searchIndex)
  );

  console.log(`Built search index with ${searchIndex.length} entries`);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
