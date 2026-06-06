import { PageHeader } from "../../components/ui/UI";
import { ProjectDetailCard } from "../../components/projects/ProjectDetailCard";
import { useNavigate } from "react-router-dom";

export default function ProjectDetailPage() {
    const navigate = useNavigate();

  return (
    <div>
      <PageHeader eyebrow="Projects" title="Project Detail" action = {
        <button onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
            Back
        </button>
      }/>
        
        <ProjectDetailCard />

    </div>
  );
}