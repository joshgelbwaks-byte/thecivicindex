"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import type { DrilldownNode, LegislatorSummary } from "@/lib/types";
import { DrilldownCard } from "./drilldown-card";
import { CurrentPastToggle } from "@/components/shared/current-past-toggle";
import { BreadcrumbNav } from "@/components/layout/breadcrumb-nav";

interface DrilldownExplorerProps {
  rootNode: DrilldownNode;
  legislatorIndex: LegislatorSummary[];
  initialStack?: DrilldownNode[];
}

export function DrilldownExplorer({
  rootNode,
  legislatorIndex,
  initialStack,
}: DrilldownExplorerProps) {
  const [stack, setStack] = useState<DrilldownNode[]>(
    initialStack || [rootNode]
  );
  const [showPast, setShowPast] = useState(false);
  const router = useRouter();

  const current = stack[stack.length - 1];

  const handleDrillDown = useCallback(
    (node: DrilldownNode) => {
      if (node.type === "politician" && node.legislatorId) {
        router.push(`/politician/${node.legislatorId}`);
        return;
      }
      setStack((prev) => [...prev, node]);
    },
    [router]
  );

  const handleBack = useCallback(() => {
    setStack((prev) => prev.slice(0, -1));
  }, []);

  const handleBreadcrumbClick = useCallback((index: number) => {
    setStack((prev) => prev.slice(0, index + 1));
  }, []);

  const resolvedItems = useMemo(() => {
    if (current.type === "chamber" && current.meta?.chamber) {
      const chamber = current.meta.chamber as string;
      return legislatorIndex
        .filter((l) => l.chamber === chamber)
        .filter((l) => showPast || l.isCurrent)
        .sort((a, b) => a.lastName.localeCompare(b.lastName))
        .map(
          (l): DrilldownNode => ({
            id: l.bioguideId,
            title: l.officialFullName,
            description: `${l.party} — ${l.state}${l.district ? `, District ${l.district}` : ""}`,
            type: "politician",
            legislatorId: l.bioguideId,
            meta: {
              party: l.party,
              state: l.state,
              photoUrl: l.photoUrl,
              isCurrent: l.isCurrent,
            },
          })
        );
    }
    return current.items || [];
  }, [current, legislatorIndex, showPast]);

  const isChamberView = current.type === "chamber";
  const gridCols = isChamberView
    ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {stack.length > 1 && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          )}
          <div className="min-w-0">
            <BreadcrumbNav stack={stack} onNavigate={handleBreadcrumbClick} />
            <h1 className="text-2xl font-semibold truncate">{current.title}</h1>
            {current.description && stack.length === 1 && (
              <p className="text-sm text-muted-foreground mt-1">
                {current.description}
              </p>
            )}
          </div>
        </div>

        {isChamberView && (
          <CurrentPastToggle showPast={showPast} onToggle={setShowPast} />
        )}
      </div>

      {isChamberView && (
        <p className="text-sm text-muted-foreground">
          Showing {resolvedItems.length}{" "}
          {showPast ? "current and past" : "current"} members
        </p>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id + (isChamberView ? `-${showPast}` : "")}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.25 }}
          className={`grid ${gridCols} gap-4`}
        >
          {resolvedItems.map((item) => (
            <DrilldownCard
              key={item.id}
              node={item}
              onClick={() => handleDrillDown(item)}
            />
          ))}
          {resolvedItems.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No items to display.
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
