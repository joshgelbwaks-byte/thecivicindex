import type { LegislatorFull } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { PartyBadge } from "@/components/shared/party-badge";
import { STATE_NAMES } from "@/lib/constants";

interface TermHistoryPanelProps {
  legislator: LegislatorFull;
}

export function TermHistoryPanel({ legislator }: TermHistoryPanelProps) {
  // Display terms in reverse chronological order
  const terms = [...legislator.terms].reverse();

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium">
        Term History ({terms.length} term{terms.length !== 1 ? "s" : ""})
      </h3>
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-3 top-2 bottom-2 w-px bg-border" />

        <div className="space-y-4">
          {terms.map((term, idx) => {
            const chamber =
              term.type === "sen"
                ? "Senator"
                : "Representative";
            const stateName = STATE_NAMES[term.state] || term.state;

            return (
              <div key={idx} className="relative flex gap-4 pl-8">
                {/* Timeline dot */}
                <div
                  className={`absolute left-2 top-2 w-2.5 h-2.5 rounded-full border-2 border-background ${
                    idx === 0 ? "bg-primary" : "bg-muted-foreground"
                  }`}
                />

                <div className="flex-1 pb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium">{chamber}</span>
                    <PartyBadge party={term.party} />
                    {term.congress && (
                      <Badge variant="outline" className="text-xs">
                        {term.congress}th Congress
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {stateName}
                    {term.district !== undefined &&
                      `, District ${term.district}`}
                    {term.type === "sen" &&
                      term.stateRank &&
                      ` (${term.stateRank})`}
                    {term.class !== undefined && ` — Class ${term.class}`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(term.start).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}{" "}
                    &ndash;{" "}
                    {new Date(term.end).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
