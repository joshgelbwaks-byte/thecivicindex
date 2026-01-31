import Link from "next/link";
import { Landmark } from "lucide-react";
import { SearchBar } from "@/components/search/search-bar";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto flex h-14 items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold shrink-0">
          <Landmark className="w-5 h-5" />
          <span className="hidden sm:inline">The Civic Index</span>
        </Link>
        <div className="flex-1" />
        <SearchBar />
        <nav className="flex items-center gap-4 text-sm shrink-0">
          <Link
            href="/about"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}
