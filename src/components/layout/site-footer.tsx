export function SiteFooter() {
  return (
    <footer className="border-t py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            The Civic Index &mdash; An impartial resource for civic transparency.
          </p>
          <p>
            Data sourced from{" "}
            <a
              href="https://www.congress.gov"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              Congress.gov
            </a>
            ,{" "}
            <a
              href="https://github.com/unitedstates/congress-legislators"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              @unitedstates
            </a>
            , and{" "}
            <a
              href="https://voteview.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              Voteview
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
