"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface CurrentPastToggleProps {
  showPast: boolean;
  onToggle: (showPast: boolean) => void;
}

export function CurrentPastToggle({ showPast, onToggle }: CurrentPastToggleProps) {
  return (
    <ToggleGroup
      type="single"
      value={showPast ? "all" : "current"}
      onValueChange={(val) => {
        if (val) onToggle(val === "all");
      }}
      className="shrink-0"
    >
      <ToggleGroupItem value="current" className="text-xs px-3">
        Current
      </ToggleGroupItem>
      <ToggleGroupItem value="all" className="text-xs px-3">
        All (since 2015)
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
