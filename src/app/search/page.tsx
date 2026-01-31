import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchResults } from "@/components/search/search-results";

export const metadata: Metadata = {
  title: "Search — The Civic Index",
};

export default function SearchPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold">Search Politicians</h1>
              <p className="text-sm text-muted-foreground mt-1">Loading...</p>
            </div>
          </div>
        }
      >
        <SearchResults />
      </Suspense>
    </div>
  );
}
