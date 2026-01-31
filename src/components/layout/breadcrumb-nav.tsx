"use client";

import type { DrilldownNode } from "@/lib/types";
import { ChevronRight } from "lucide-react";

interface BreadcrumbNavProps {
  stack: DrilldownNode[];
  onNavigate: (index: number) => void;
}

export function BreadcrumbNav({ stack, onNavigate }: BreadcrumbNavProps) {
  if (stack.length <= 1) return null;

  return (
    <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-1 overflow-x-auto">
      {stack.slice(0, -1).map((node, index) => (
        <span key={node.id} className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onNavigate(index)}
            className="hover:text-foreground transition-colors hover:underline"
          >
            {node.title}
          </button>
          <ChevronRight className="w-3 h-3" />
        </span>
      ))}
    </nav>
  );
}
