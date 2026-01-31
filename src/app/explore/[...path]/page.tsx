import {
  getDrilldownTree,
  getLegislatorIndex,
  resolvePathToStack,
} from "@/lib/data";
import { DrilldownExplorer } from "@/components/drilldown/drilldown-explorer";
import { notFound } from "next/navigation";

// Pre-generate the main drilldown paths
export async function generateStaticParams() {
  return [
    { path: ["executive"] },
    { path: ["legislative"] },
    { path: ["legislative", "senate"] },
    { path: ["legislative", "house"] },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path: pathSegments } = await params;
  const tree = await getDrilldownTree();
  const stack = resolvePathToStack(tree, pathSegments);
  const current = stack[stack.length - 1];

  return {
    title: `${current.title} — The Civic Index`,
    description: current.description,
  };
}

export default async function ExplorePage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path: pathSegments } = await params;
  const tree = await getDrilldownTree();
  const legislatorIndex = await getLegislatorIndex();
  const initialStack = resolvePathToStack(tree, pathSegments);

  // If path didn't resolve beyond root, it's a bad URL
  if (initialStack.length <= 1 && pathSegments.length > 0) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <DrilldownExplorer
        rootNode={tree}
        legislatorIndex={legislatorIndex}
        initialStack={initialStack}
      />
    </div>
  );
}
