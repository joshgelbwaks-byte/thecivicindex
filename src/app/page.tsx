import { getDrilldownTree, getLegislatorIndex } from "@/lib/data";
import { DrilldownExplorer } from "@/components/drilldown/drilldown-explorer";

export default async function Home() {
  const tree = await getDrilldownTree();
  const legislatorIndex = await getLegislatorIndex();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <DrilldownExplorer rootNode={tree} legislatorIndex={legislatorIndex} />
    </div>
  );
}
