import { PageHeader } from "../../components/ui/UI";
import { useNavigate } from "react-router-dom";
import type { ProjectDto } from "../../models/project/ProjectType";
import { useEffect, useState } from "react";
import { ProjectCard } from "../../components/projects/ProjectCard";
import { useAuth } from '../../hooks/auth/useAuthHook';
import { teamApi } from "../../api_services/teams/TeamApiService";
import { projectWatcherApi } from "../../api_services/projects/project_watcher/ProjectWatcherApiService";

export default function ProjectWatching() {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [projects, setProjects] = useState<ProjectDto[]>([]);
    const { user } = useAuth();


    useEffect(()=>{
        teamApi.getUserTeams().then(teams=>{
            setProjects([]);
            setError("");
            if(!teams.success) setError(teams.message);

            projectWatcherApi.getAllWatcherProject(user!.id, teams.data!).then(res=>{
                if(!res.success) setError(res.message);
                setProjects(res.data!);
            }).catch((e)=>{ setError("Failed to retrieve any project! " + e); })
        }).catch(()=>{setError("Failed to retrieve teams for projects!");})
    },[user])

  return (
    <div>
        <PageHeader eyebrow="Projects you are watching" title="Projects" action = {
            <button onClick={() => navigate(-1)}
                className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                Back
            </button>
        }/>

        {error && (
                <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
                {error}
                </div>
        )}

        <div className="flex flex-col gap-2">
            {!projects || projects.length === 0 ? (
                <p style={{ color: 'gray', fontSize: 15 }}>
                    Not watching any projects.......
                </p>
            ) : (
                projects.map(project => (
                <ProjectCard
                    key={project.id}
                    onClick={() => navigate(`/teams/${3}/projects/${project.id}`)}
                    project={project}
                    onDelete={() => {}}
                    functional={false}
                />
                ))
            )}
        </div>
    </div>
  );
}