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
                    className="p-1.5 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                    title="Delete tag">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                </button>
        )}
      </div>
    </div>
  );
}