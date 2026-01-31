"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, X } from "lucide-react";
import { useSearch } from "@/hooks/use-search";
import type { SearchEntry } from "@/lib/types";
import { PARTY_COLORS } from "@/lib/constants";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchEntry[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const { initSearch, search, isReady } = useSearch();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Initialize search on first focus
  const handleFocus = useCallback(() => {
    initSearch();
    setIsOpen(true);
  }, [initSearch]);

  // Search on query change
  useEffect(() => {
    if (!isReady || !query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setResults(search(query).slice(0, 8));
      setSelectedIndex(-1);
    }, 150);
    return () => clearTimeout(timer);
  }, [query, isReady, search]);

  // Close on click outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Keyboard shortcut: Ctrl/Cmd + K
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
        initSearch();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [initSearch]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        navigateToResult(results[selectedIndex]);
      } else if (query.trim()) {
        router.push(`/search?q=${encodeURIComponent(query)}`);
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const navigateToResult = (result: SearchEntry) => {
    router.push(`/politician/${result.id}`);
    setIsOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          placeholder="Search politicians... (Ctrl+K)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          className="pl-9 pr-8 h-9 w-56 sm:w-72"
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              setResults([]);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2"
          >
            <X className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute top-full mt-1 w-80 bg-popover border rounded-lg shadow-lg z-50 overflow-hidden">
          {results.map((result, idx) => (
            <button
              key={result.id}
              className={`w-full text-left px-3 py-2 flex items-center gap-2 text-sm hover:bg-accent transition-colors ${
                idx === selectedIndex ? "bg-accent" : ""
              }`}
              onClick={() => navigateToResult(result)}
              onMouseEnter={() => setSelectedIndex(idx)}
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{result.n}</p>
                <p className="text-xs text-muted-foreground">
                  {result.c === "S" ? "Senate" : "House"} &mdash; {result.s}
                  {result.d !== undefined && `, District ${result.d}`}
                </p>
              </div>
              <Badge
                variant="secondary"
                className={`text-xs shrink-0 ${PARTY_COLORS[result.p] || ""}`}
              >
                {result.p}
              </Badge>
              {!result.cur && (
                <Badge variant="outline" className="text-xs shrink-0">
                  Former
                </Badge>
              )}
            </button>
          ))}
          <button
            className="w-full text-left px-3 py-2 text-xs text-primary hover:bg-accent border-t"
            onClick={() => {
              router.push(`/search?q=${encodeURIComponent(query)}`);
              setIsOpen(false);
            }}
          >
            See all results for &ldquo;{query}&rdquo;
          </button>
        </div>
      )}
    </div>
  );
}
