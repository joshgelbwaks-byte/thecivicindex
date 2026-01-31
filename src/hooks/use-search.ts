"use client";

import { useState, useRef, useCallback } from "react";
import type Fuse from "fuse.js";
import type { SearchEntry } from "@/lib/types";

export function useSearch() {
  const fuseRef = useRef<Fuse<SearchEntry> | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const initSearch = useCallback(async () => {
    if (fuseRef.current || isLoading) return;
    setIsLoading(true);
    try {
      const [{ default: Fuse }, { createSearchIndex }] = await Promise.all([
        import("fuse.js"),
        import("@/lib/search"),
      ]);

      // Load search index from API endpoint
      const res = await fetch("/api/search-index");
      const searchData: SearchEntry[] = await res.json();

      fuseRef.current = createSearchIndex(searchData);
      setIsReady(true);
    } catch (err) {
      console.error("Failed to initialize search:", err);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const search = useCallback(
    (
      query: string,
      options?: { chamber?: "S" | "H"; currentOnly?: boolean }
    ): SearchEntry[] => {
      if (!fuseRef.current || !query.trim()) return [];

      let results = fuseRef.current.search(query).map((r) => r.item);

      if (options?.chamber) {
        results = results.filter((r) => r.c === options.chamber);
      }

      if (options?.currentOnly) {
        results = results.filter((r) => r.cur);
      }

      return results;
    },
    []
  );

  return { initSearch, search, isReady, isLoading };
}
