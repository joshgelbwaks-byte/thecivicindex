import Fuse, { type IFuseOptions } from "fuse.js";
import type { SearchEntry } from "./types";

const fuseOptions: IFuseOptions<SearchEntry> = {
  keys: [
    { name: "n", weight: 1.0 },
    { name: "s", weight: 0.5 },
    { name: "p", weight: 0.3 },
  ],
  threshold: 0.3,
  includeScore: true,
  minMatchCharLength: 2,
};

export function createSearchIndex(data: SearchEntry[]): Fuse<SearchEntry> {
  return new Fuse(data, fuseOptions);
}
