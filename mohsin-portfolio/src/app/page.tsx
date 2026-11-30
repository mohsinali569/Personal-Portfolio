import Workspace from "@/components/workspace/Workspace";
import { visibleCaseStudies } from "@/lib/caseStudies";

export default function Home() {
  return <Workspace caseLogCount={visibleCaseStudies().length} />;
}
