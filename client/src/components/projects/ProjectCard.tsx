import type { ProjectDto } from "../../models/project/ProjectType";

type ProjectCardProps = {
    onClick: () => void;
    project: ProjectDto;
    onDelete: (id: number) => void;
    functional: boolean;
};

export function ProjectCard({ onClick, project, onDelete, functional }: ProjectCardProps) {
    return (
    <div onClick={onClick}
      className="flex items-center gap-4 rounded-xl border border-white/8 bg-white/2 px-5 py-4 cursor-pointer hover:brightness-110 transition-all">

      {/* Kruzic sa prvim slovom tima */}
      <div className="w-8 h-8 rounded-full bg-white/8 border border-white/10 flex items-center justify-center shrink-0">
        <span className="text-xs text-white/50">{project.name[0].toUpperCase()}</span>
      </div>

      {/* Informacije */}
      <div className="flex-1">
        <p style={{ color: "#8B8FE8" }} className="text-sm font-medium">{project.name}</p>
        <p className="text-white/25 text-xs font-mono mt-0.5">Deadline: {new Date(project.deadline).toLocaleDateString()}</p>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-white/25 text-xs">#{project.id!}</span>
        <span className="text-white/30 text-xs">{project.status ?? "Uknown"}</span>
        <span className="text-white/20 text-xs">←</span>
        {functional &&
            (
                <button onClick={(e) => {
                                e.stopPropagation();
                                onDelete(project.id);}}
                    className="px-4 py-2 rounded-xl bg-[#610505] hover:bg-[#9b0505] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                    🗑️
                </button>
        )}
      </div>
    </div>
  );
}