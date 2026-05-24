import { useState, useEffect } from "react";
import { IconPicker } from "../teams/IconPicker";
import type { ProjectDto } from "../../models/project/ProjectType";
import { useParams } from "react-router-dom";
import { projectApi } from "../../api_services/projects/ProjectApiService";
import { ProjectPriority } from "../../models/project/ProjectPriority";
import { ProjectStatus } from '../../models/project/ProjectStatus';
import { PageHeader } from "../ui/UI";
import { UpdateProjectModal } from "./UpdateProjec";

export function ProjectDetailCard() {
    const { projectId } = useParams();
    const [icon, setIcon] = useState("🕮");
    const [showIconPicker, setShowIconPicker] = useState(false);
    const [project, setProject] = useState<ProjectDto>();
    const [error, setError] = useState("");
    const [showUpdate, setShowUpdate] = useState(false);

    useEffect(() =>{
        projectApi.getProjectDetails((Number)(projectId!)).then( res => {
            if(!res.success) setError(res.message);
            else{
                console.log(res.data![0]);
                setProject(res.data![0]);
            }
        }).catch(()=>{ setError("Failed to get project details") });
    }, [projectId])

    const handleProjectClose = async (update: ProjectDto|null) => {
        if (update) {
            setProject(update);
        } 
    };  

  return (
    <div onClick={()=> setShowUpdate(true)}>
        {showUpdate && <UpdateProjectModal onClose={(update: ProjectDto | undefined) => {handleProjectClose(update!); setShowUpdate(false);}} project={project!} />}
        <div className="rounded-2xl border border-white/8 bg-white/2 p-6">
            <div className="flex items-center gap-3">
                <div onClick={() => setShowIconPicker(true)} className="w-13 h-13 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center">
                    <span className="text-white/60 text-3xl font-bold" style={ {color: "#8B8FE8"} }>{icon}</span>
                </div>
                {showIconPicker && (
                <IconPicker
                    current={icon}
                    onSelect={setIcon}
                    onClose={() => setShowIconPicker(false)}
                />
                )}
                    <PageHeader title={project?.name? project!.name: ""} eyebrow={`Project ID: ${project?.id ?? -1}`} />
            </div>

            <div>
                <p className="text-white/70 text-md font-medium">Project Description:</p>
                <p className="text-white/30 text-sm">{project?.description}</p>
            </div>

            {error && (
                <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
                    {error}
                </div>
            )}

            <div style={{ marginTop: "10px" }} className="pt-3 border-t border-white/5 flex items-center gap-4">
                <span className="text-white/25 text-xs font-mono">Deadline: {new Date(project?.deadline? project.deadline: new Date()).toLocaleDateString()}</span>
                <span className="text-white/25 text-xs font-mono">|</span>           
                {
                (() => {
                    switch (project?.status) {
                    case ProjectStatus.ACTIVE:
                        return <span className="text-yellow-400/70 text-xs font-mono">● ACTIVE</span> 
                    case ProjectStatus.COMPLETED:
                        return <span className="text-green-400/70 text-xs font-mono">✓ COMPLETED</span> 
                    case ProjectStatus.ON_HOLD:
                        return <span className="text-red-400/70 text-xs font-mono">▲ ON_HOLD</span> 
                    case ProjectStatus.PLANNING:
                        return <span className="text-purple-400/70 text-xs font-mono">✱ PLANNING</span> 
                    default:
                        return <span className="text-yellow-400/70 text-xs font-mono">● ACTIVE</span> 
                    }
                })()
                }
                <span className="text-white/25 text-xs font-mono">|</span>
                {
                (() => {
                    switch (project?.priority) {
                    case ProjectPriority.LOW:
                        return <span className="text-green-400/70 text-xs font-mono">▼ Low</span> 
                    case ProjectPriority.MEDIUM:
                        return <span className="text-yellow-400/70 text-xs font-mono">▶ Medium</span> 
                    case ProjectPriority.HIGH:
                        return <span className="text-red-400/70 text-xs font-mono">▲ High</span> 
                    case ProjectPriority.CRITICAL:
                        return <span className="text-purple-400/70 text-xs font-mono">✱ Critical</span> 
                    default:
                        return <span className="text-yellow-400/70 text-xs font-mono">▶ Medium</span> 
                    }
                })()
                }
            </div>
        </div>
        <div className="rounded-2xl border border-white/8 bg-white/2 p-3 pl-6 mt-2 overflow-x-auto flex flex-nowrap">
            <p className="text-white/70 text-md font-medium mb-2 mr-2">Project Tags:</p>

            <div className="flex flex-nowrap gap-2 w-max">
                <p className="whitespace-nowrap px-3 py-1 rounded-lg bg-white/5 text-white/60 text-sm">
                    tag1
                </p>

                <p className="whitespace-nowrap px-3 py-1 rounded-lg bg-white/5 text-white/60 text-sm">
                    tag2
                </p>

                <p className="whitespace-nowrap px-3 py-1 rounded-lg bg-white/5 text-white/60 text-sm">
                    tag3
                </p>
            </div>
        </div>
    </div>
  );
}