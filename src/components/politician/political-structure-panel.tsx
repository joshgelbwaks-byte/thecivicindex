import type { LegislatorFull } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface PoliticalStructurePanelProps {
  legislator: LegislatorFull;
}

export function PoliticalStructurePanel({
  legislator,
}: PoliticalStructurePanelProps) {
  const lastTerm = legislator.terms[legislator.terms.length - 1];
  const chamber = lastTerm.type === "sen" ? "Senate" : "House of Representatives";

  // Group committees by type (main committees vs subcommittees)
  const mainCommittees = legislator.committees.filter(
    (c) => !c.committeeName.includes(" - ")
  );
  const subcommittees = legislator.committees.filter(
    (c) => c.committeeName.includes(" - ")
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium mb-3">Chamber</h3>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{chamber}</p>
                <p className="text-sm text-muted-foreground">
                  {lastTerm.state}
                  {lastTerm.district !== undefined &&
                    `, District ${lastTerm.district}`}
                  {lastTerm.type === "sen" &&
                    lastTerm.stateRank &&
                    ` (${lastTerm.stateRank} senator)`}
                </p>
              </div>
              {lastTerm.class && (
                <Badge variant="outline">Class {lastTerm.class}</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {mainCommittees.length > 0 && (
        <div>
          <h3 className="text-sm font-medium mb-3">
            Committee Assignments ({mainCommittees.length})
          </h3>
          <div className="space-y-2">
            {mainCommittees.map((c) => (
              <Card key={c.committeeId}>
                <CardContent className="p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{c.committeeName}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {c.chamber}
                    </p>
                  </div>
                  {c.role !== "Member" && (
                    <Badge variant="secondary" className="text-xs">
                      {c.role}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {subcommittees.length > 0 && (
        <div>
          <h3 className="text-sm font-medium mb-3">
            Subcommittee Assignments ({subcommittees.length})
          </h3>
          <div className="space-y-2">
            {subcommittees.map((c) => (
              <Card key={c.committeeId}>
                <CardContent className="p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm">{c.committeeName}</p>
                  </div>
                  {c.role !== "Member" && (
                    <Badge variant="secondary" className="text-xs">
                      {c.role}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {legislator.committees.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No current committee assignments on record.
        </p>
      )}
    </div>
  );
}
