import { Badge } from "@/components/ui/badge";
import { PARTY_COLORS } from "@/lib/constants";

interface PartyBadgeProps {
  party: string;
}

export function PartyBadge({ party }: PartyBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={`text-xs ${PARTY_COLORS[party] || ""}`}
    >
      {party}
    </Badge>
  );
}
