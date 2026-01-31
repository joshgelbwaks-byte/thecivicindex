"use client";

import { useState } from "react";
import type { LegislatorFull } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";

interface PoliticalInvolvementPanelProps {
  legislator: LegislatorFull;
}

function ProgressBar({
  value,
  label,
  color = "bg-primary",
}: {
  value: number;
  label: string;
  color?: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value.toFixed(1)}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
    </div>
  );
}

function IdeologyScale({ value }: { value: number }) {
  // DW-NOMINATE ranges from -1 (liberal) to +1 (conservative)
  const position = ((value + 1) / 2) * 100;
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        Ideology (DW-NOMINATE 1st dimension)
      </p>
      <div className="relative h-4 bg-gradient-to-r from-blue-200 via-gray-200 to-red-200 rounded-full">
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-foreground border-2 border-background"
          style={{ left: `${position}%`, transform: "translate(-50%, -50%)" }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Liberal (-1.0)</span>
        <span className="font-medium">{value.toFixed(3)}</span>
        <span>Conservative (+1.0)</span>
      </div>
      <p className="text-xs text-muted-foreground">
        Source:{" "}
        <a
          href="https://voteview.com/about"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          Voteview DW-NOMINATE
        </a>
      </p>
    </div>
  );
}

const INITIAL_DISPLAY_COUNT = 10;

export function PoliticalInvolvementPanel({
  legislator,
}: PoliticalInvolvementPanelProps) {
  const [showAllVotes, setShowAllVotes] = useState(false);
  const [showAllBills, setShowAllBills] = useState(false);

  const vs = legislator.votingSummary;
  const hasVotingData = vs && vs.totalVotes > 0;

  const displayedVotes = showAllVotes
    ? legislator.keyVotes
    : legislator.keyVotes.slice(0, INITIAL_DISPLAY_COUNT);

  const displayedBills = showAllBills
    ? legislator.sponsoredBills
    : legislator.sponsoredBills.slice(0, INITIAL_DISPLAY_COUNT);

  return (
    <div className="space-y-6">
      {hasVotingData && (
        <div>
          <h3 className="text-sm font-medium mb-3">
            Voting Summary (Congress #{vs.congressNumber})
          </h3>
          <Card>
            <CardContent className="p-4 space-y-4">
              <ProgressBar
                value={vs.attendancePercent}
                label="Attendance"
                color="bg-green-500"
              />
              <ProgressBar
                value={vs.partyLoyaltyPercent}
                label="Party Loyalty"
                color="bg-blue-500"
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-center">
                <div>
                  <p className="text-lg font-semibold">{vs.totalVotes}</p>
                  <p className="text-xs text-muted-foreground">Total Votes</p>
                </div>
                <div>
                  <p className="text-lg font-semibold">{vs.votesWithParty}</p>
                  <p className="text-xs text-muted-foreground">With Party</p>
                </div>
                <div>
                  <p className="text-lg font-semibold">
                    {vs.votesAgainstParty}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Against Party
                  </p>
                </div>
                <div>
                  <p className="text-lg font-semibold">{vs.missedVotes}</p>
                  <p className="text-xs text-muted-foreground">Missed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {vs?.nominateDim1 !== undefined && (
        <div>
          <IdeologyScale value={vs.nominateDim1} />
        </div>
      )}

      {legislator.keyVotes.length > 0 && (
        <div>
          <h3 className="text-sm font-medium mb-3">
            Key Votes ({legislator.keyVotes.length})
          </h3>
          <div className="space-y-2">
            {displayedVotes.map((vote) => (
              <Card key={`${vote.congress}-${vote.chamber}-${vote.rollNumber}`}>
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <Badge
                      variant={
                        vote.memberVote === "Yea"
                          ? "default"
                          : vote.memberVote === "Nay"
                            ? "destructive"
                            : "secondary"
                      }
                      className="mt-0.5 shrink-0"
                    >
                      {vote.memberVote}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      {vote.billTitle && (
                        <p className="text-sm font-medium">{vote.billTitle}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {vote.question}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {vote.result} ({vote.yeas}-{vote.nays}) &mdash;{" "}
                        {vote.date}
                      </p>
                      {vote.url && (
                        <a
                          href={vote.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          View on official source
                        </a>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {legislator.keyVotes.length > INITIAL_DISPLAY_COUNT && (
            <button
              onClick={() => setShowAllVotes(!showAllVotes)}
              className="mt-3 text-sm text-primary hover:underline"
            >
              {showAllVotes
                ? "Show fewer votes"
                : `Show all ${legislator.keyVotes.length} votes`}
            </button>
          )}
        </div>
      )}

      {legislator.sponsoredBills.length > 0 && (
        <div>
          <h3 className="text-sm font-medium mb-3">
            Sponsored Legislation ({legislator.sponsoredBills.length})
          </h3>
          <div className="space-y-2">
            {displayedBills.map((bill) => (
              <Card key={bill.billId}>
                <CardContent className="p-3">
                  <p className="text-sm font-medium">
                    {bill.shortTitle || bill.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {bill.type.toUpperCase()} {bill.number} &mdash; Introduced{" "}
                    {bill.introducedDate}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Latest: {bill.latestAction}
                  </p>
                  {bill.url && (
                    <a
                      href={bill.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      View on Congress.gov
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          {legislator.sponsoredBills.length > INITIAL_DISPLAY_COUNT && (
            <button
              onClick={() => setShowAllBills(!showAllBills)}
              className="mt-3 text-sm text-primary hover:underline"
            >
              {showAllBills
                ? "Show fewer bills"
                : `Show all ${legislator.sponsoredBills.length} bills`}
            </button>
          )}
        </div>
      )}

      {!hasVotingData &&
        legislator.keyVotes.length === 0 &&
        legislator.sponsoredBills.length === 0 && (
          <p className="text-sm text-muted-foreground py-4">
            Voting records and bill sponsorship data will be available in a
            future update. Visit the official sources linked in the Personal
            Information tab for current records.
          </p>
        )}
    </div>
  );
}
