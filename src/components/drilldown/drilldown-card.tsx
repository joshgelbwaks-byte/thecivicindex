"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { DrilldownNode } from "@/lib/types";
import { PARTY_COLORS, PARTY_DOT_COLORS } from "@/lib/constants";
import {
  Landmark,
  Building2,
  Shield,
  ScrollText,
  Users,
  ChevronRight,
  User,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  landmark: Landmark,
  "building-2": Building2,
  shield: Shield,
  scroll: ScrollText,
  users: Users,
  user: User,
};

interface DrilldownCardProps {
  node: DrilldownNode;
  onClick: () => void;
}

export function DrilldownCard({ node, onClick }: DrilldownCardProps) {
  const hasChildren = !!node.items || node.type === "chamber";
  const isPolitician = node.type === "politician";
  const Icon = node.icon ? ICON_MAP[node.icon] : null;
  const party = (node.meta?.party as string) || "";
  const photoUrl = node.meta?.photoUrl as string | undefined;
  const memberCount = node.meta?.memberCount as number | undefined;
  const isCurrent = node.meta?.isCurrent as boolean | undefined;

  return (
    <Card
      className="cursor-pointer hover:shadow-lg transition-shadow rounded-2xl group"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {isPolitician && photoUrl ? (
            <div className="relative shrink-0">
              <img
                src={photoUrl}
                alt={node.title}
                className="w-12 h-12 rounded-full object-cover bg-muted"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "";
                  (e.target as HTMLImageElement).className =
                    "w-12 h-12 rounded-full bg-muted flex items-center justify-center";
                }}
              />
              {party && (
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-gray-900 ${PARTY_DOT_COLORS[party] || "bg-gray-400"}`}
                />
              )}
            </div>
          ) : Icon ? (
            <div className="shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
              <Icon className="w-5 h-5 text-muted-foreground" />
            </div>
          ) : null}

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-medium truncate">{node.title}</h2>
              {isPolitician && isCurrent === false && (
                <Badge variant="outline" className="text-xs shrink-0">
                  Former
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {node.description}
            </p>
            <div className="flex items-center gap-2 pt-0.5">
              {isPolitician && party && (
                <Badge
                  variant="secondary"
                  className={`text-xs ${PARTY_COLORS[party] || ""}`}
                >
                  {party}
                </Badge>
              )}
              {memberCount !== undefined && (
                <span className="text-xs text-muted-foreground">
                  {memberCount} members
                </span>
              )}
              {hasChildren && (
                <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
