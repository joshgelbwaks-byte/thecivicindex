import fs from "fs/promises";
import path from "path";
import type { DrilldownNode, LegislatorSummary, LegislatorFull } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");

export async function getDrilldownTree(): Promise<DrilldownNode> {
  const raw = await fs.readFile(path.join(DATA_DIR, "drilldown-tree.json"), "utf-8");
  return JSON.parse(raw);
}

export async function getLegislatorIndex(): Promise<LegislatorSummary[]> {
  const raw = await fs.readFile(path.join(DATA_DIR, "legislators", "index.json"), "utf-8");
  return JSON.parse(raw);
}

export async function getLegislator(bioguideId: string): Promise<LegislatorFull | null> {
  try {
    const raw = await fs.readFile(
      path.join(DATA_DIR, "legislators", `${bioguideId}.json`),
      "utf-8"
    );
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function getSearchIndex(): Promise<unknown[]> {
  const raw = await fs.readFile(path.join(DATA_DIR, "search-index.json"), "utf-8");
  return JSON.parse(raw);
}

export function resolvePathToStack(
  root: DrilldownNode,
  pathSegments: string[]
): DrilldownNode[] {
  const stack: DrilldownNode[] = [root];
  let current = root;

  for (const segment of pathSegments) {
    const child = current.items?.find((item) => item.id === segment);
    if (!child) break;
    stack.push(child);
    current = child;
  }

  return stack;
}
