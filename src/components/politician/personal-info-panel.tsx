import type { LegislatorFull } from "@/lib/types";
import { STATE_NAMES } from "@/lib/constants";
import { PartyBadge } from "@/components/shared/party-badge";
import { Globe } from "lucide-react";

interface PersonalInfoPanelProps {
  legislator: LegislatorFull;
}

function computeAge(birthday: string): number | null {
  if (!birthday) return null;
  const birth = new Date(birthday);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

export function PersonalInfoPanel({ legislator }: PersonalInfoPanelProps) {
  const lastTerm = legislator.terms[legislator.terms.length - 1];
  const age = computeAge(legislator.bio.birthday);
  const stateName = STATE_NAMES[lastTerm.state] || lastTerm.state;

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-6">
        <img
          src={legislator.photoUrl}
          alt={legislator.name.officialFull}
          className="w-28 h-28 rounded-xl object-cover bg-muted shrink-0"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">
            {legislator.name.officialFull}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <PartyBadge party={lastTerm.party} />
            <span>{stateName}</span>
            {lastTerm.district !== undefined && (
              <span>District {lastTerm.district}</span>
            )}
          </div>
          {legislator.bio.birthday && (
            <p className="text-sm text-muted-foreground">
              Born {new Date(legislator.bio.birthday).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
              {age !== null && ` (age ${age})`}
            </p>
          )}
          {legislator.bio.gender && (
            <p className="text-sm text-muted-foreground">
              Gender: {legislator.bio.gender === "M" ? "Male" : "Female"}
            </p>
          )}
          {legislator.bio.religion && (
            <p className="text-sm text-muted-foreground">
              Religion: {legislator.bio.religion}
            </p>
          )}
        </div>
      </div>

      {legislator.websiteUrl && (
        <div className="flex items-start gap-2 text-sm">
          <Globe className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
          <a
            href={legislator.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Official Website
          </a>
        </div>
      )}

      <div className="pt-4 border-t">
        <h3 className="text-sm font-medium mb-2">Official Sources</h3>
        <div className="flex flex-wrap gap-3 text-xs">
          <a
            href={legislator.sources.bioguide}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Biographical Directory
          </a>
          <a
            href={legislator.sources.congressGov}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Congress.gov
          </a>
          {legislator.sources.govtrack && (
            <a
              href={legislator.sources.govtrack}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              GovTrack
            </a>
          )}
          {legislator.sources.senate && (
            <a
              href={legislator.sources.senate}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Senate.gov
            </a>
          )}
          {legislator.sources.house && (
            <a
              href={legislator.sources.house}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              House.gov
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
