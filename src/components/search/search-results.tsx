"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Search } from "lucide-react";
import { useSearch } from "@/hooks/use-search";
import type { SearchEntry } from "@/lib/types";
import { PARTY_COLORS } from "@/lib/constants";

export function SearchResults() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [chamber, setChamber] = useState<"all" | "S" | "H">("all");
  const [status, setStatus] = useState<"all" | "current">("all");
  const { initSearch, search, isReady, isLoading } = useSearch();

  // Initialize search on mount
  useEffect(() => {
    initSearch();
  }, [initSearch]);

  const results = useMemo(() => {
    if (!isReady || !query.trim()) return [];
    let items = search(query);

    if (chamber !== "all") {
      items = items.filter((r) => r.c === chamber);
    }
    if (status === "current") {
      items = items.filter((r) => r.cur);
    }

    return items;
  }, [query, chamber, status, isReady, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Search Politicians</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Search by name, state, or party across all US legislators.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, state, or party..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
            autoFocus
          />
        </div>
        <div className="flex gap-2">
          <ToggleGroup
            type="single"
            value={chamber}
            onValueChange={(val) => {
              if (val) setChamber(val as "all" | "S" | "H");
            }}
          >
            <ToggleGroupItem value="all" className="text-xs px-3">
              All
            </ToggleGroupItem>
            <ToggleGroupItem value="S" className="text-xs px-3">
              Senate
            </ToggleGroupItem>
            <ToggleGroupItem value="H" className="text-xs px-3">
              House
            </ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup
            type="single"
            value={status}
            onValueChange={(val) => {
              if (val) setStatus(val as "all" | "current");
            }}
          >
            <ToggleGroupItem value="all" className="text-xs px-3">
              All
            </ToggleGroupItem>
            <ToggleGroupItem value="current" className="text-xs px-3">
              Current
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading search index...</p>
      )}

      {isReady && query.trim() && (
        <p className="text-sm text-muted-foreground">
          {results.length} result{results.length !== 1 ? "s" : ""} for &ldquo;
          {query}&rdquo;
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {results.map((result) => (
          <SearchResultCard key={result.id} result={result} />
        ))}
      </div>

      {isReady && query.trim() && results.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No politicians found matching &ldquo;{query}&rdquo;.
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Try a different name, state abbreviation, or party name.
          </p>
        </div>
      )}
    </div>
  );
}

function SearchResultCard({ result }: { result: SearchEntry }) {
  return (
    <Link href={`/politician/${result.id}`}>
      <Card className="cursor-pointer hover:shadow-md transition-shadow rounded-xl h-full">
        <CardContent className="p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium text-sm truncate">{result.n}</p>
            {!result.cur && (
              <Badge variant="outline" className="text-xs shrink-0">
                Former
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {result.c === "S" ? "Senate" : "House"} &mdash; {result.s}
            {result.d !== undefined && `, District ${result.d}`}
          </p>
          <Badge
            variant="secondary"
            className={`text-xs mt-2 ${PARTY_COLORS[result.p] || ""}`}
          >
            {result.p}
          </Badge>
        </CardContent>
      </Card>
    </Link>
  );
}
