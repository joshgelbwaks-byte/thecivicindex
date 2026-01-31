import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About — The Civic Index",
  description:
    "Learn about The Civic Index methodology, data sources, and commitment to impartial civic transparency.",
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">About The Civic Index</h1>
        <p className="text-muted-foreground mt-2">
          An impartial, fact-based resource for civic transparency.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Mission</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The Civic Index provides factual, unbiased information about elected
          officials in the United States. We present voting records, committee
          assignments, legislative activity, and biographical data sourced
          directly from official government repositories. We do not rate,
          rank, or editorialize. Every data point links back to its primary
          source.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Data Sources</h2>
        <div className="grid gap-3">
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-medium">
                @unitedstates/congress-legislators
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Legislator biographical information, term history, committee
                assignments, and cross-reference identifiers. Maintained by a
                community of civic technologists and government data
                specialists. Public domain (CC0 1.0).
              </p>
              <a
                href="https://github.com/unitedstates/congress-legislators"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline mt-2 inline-block"
              >
                github.com/unitedstates/congress-legislators
              </a>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-medium">Congress.gov API</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Bill information, sponsorship data, and legislative actions.
                Official API provided by the Library of Congress.
              </p>
              <a
                href="https://api.congress.gov"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline mt-2 inline-block"
              >
                api.congress.gov
              </a>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-medium">Voteview (UCLA)</h3>
              <p className="text-xs text-muted-foreground mt-1">
                DW-NOMINATE ideological scores and voting analysis data.
                Academic research project maintained by political scientists at
                UCLA. Data is used to compute non-partisan ideological
                positioning metrics.
              </p>
              <a
                href="https://voteview.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline mt-2 inline-block"
              >
                voteview.com
              </a>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-medium">
                Congressional Biographical Directory
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Official photographs and biographical entries. Maintained by the
                Office of the Historian of the U.S. House of Representatives and
                the Office of the Secretary of the U.S. Senate.
              </p>
              <a
                href="https://bioguide.congress.gov"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline mt-2 inline-block"
              >
                bioguide.congress.gov
              </a>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Methodology</h2>
        <ul className="text-sm text-muted-foreground space-y-2 list-disc list-inside">
          <li>
            All data is sourced from official government repositories and
            established academic databases.
          </li>
          <li>
            Voting records state factual positions only (&ldquo;Voted
            Yea&rdquo;, &ldquo;Voted Nay&rdquo;) without interpretation.
          </li>
          <li>
            Ideological scores (DW-NOMINATE) are a widely-used academic metric,
            not a subjective rating. They are presented with full citation.
          </li>
          <li>
            Party loyalty percentages are mathematical calculations based on
            recorded votes, not editorial judgments.
          </li>
          <li>
            No ratings, grades, or qualitative assessments are made about any
            politician.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Coverage</h2>
        <p className="text-sm text-muted-foreground">
          Currently covers the United States Congress (Senate and House of
          Representatives), including current members and those who served in the
          last 10 years (114th Congress onward, 2015&ndash;present).
        </p>
      </section>
    </div>
  );
}
