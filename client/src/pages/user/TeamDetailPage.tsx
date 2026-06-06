import { useParams } from 'react-router-dom';
import { PageHeader } from '../../components/ui/UI';
import { useState, useEffect, useCallback } from "react";
import { AddMemberModal } from '../../components/members/AddMember';
import { AddProjectModal } from '../../components/projects/AddProject';
import { useNavigate } from 'react-router-dom';
import { projectApi } from "../../api_services/projects/ProjectApiService";
import { teamApi } from '../../api_services/teams/TeamApiService';
import type { ProjectDto } from '../../models/project/ProjectType';
import type { TeamDto } from '../../models/team/TeamType';
import { DevTeam } from '../../components/teams/DevTeam';
import type { MemberDto } from '../../models/user/MemberType';
import { useAuth } from '../../hooks/auth/useAuthHook';

type ProjectCardProps = {
    onClick: () => void;
    project: ProjectDto;
    onDelete: (id: number) => void;
};

function ProjectCard({ onClick, project, onDelete }: ProjectCardProps) {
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
        <button onClick={(e) => {
                        e.stopPropagation();
                        onDelete(project.id);}}
            className="p-1.5 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
            title="Delete tag">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
        </button>
      </div>
    </div>
  );
}



export default function TeamDetailPage() {
    const { id } = useParams();
    const [showFormMember, setShowFormMember] = useState(false);
    const [showFormProject, setShowFormProject] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();
    const [error, setError] = useState("");
    const [projects, setProjects] = useState<ProjectDto[]>([]);
    const [team, setTeam] = useState<TeamDto>();
    const [members, setMembers] = useState<MemberDto[]>([]);

    const deleteProject = async(projectId: number) => { 
        setError("");
        projectApi.deleteProject(projectId).then(async res =>{
            if(!res.success)
            {
                setError(res.message);
            }else
            {
                setProjects(prev => prev.filter(m => m.id !== projectId));
            }

        }).catch(()=>setError("Failed to remove project"));   
    };

    const deleteMember = async(memberID: number, leave: boolean) => { 
        setError("");
        teamApi.deleteMember(memberID, Number(id!)).then(async res =>{
            if(!res.success)
            {
                setError(res.message);
            }else
            {
                if(leave) navigate(`/dashboard`);
                
                setMembers(prev => prev.filter(m => m.userId !== memberID));
            }

        }).catch(()=>setError("Failed to remove member"));   
    };

    const transferOwner = async(memberID: number) => { 
        setError("");
        teamApi.changeMemberRole(memberID, Number(id!), "OWNER").then(async res =>{
            if(!res.success)
            {
                setError(res.message);
            }else
            {
                setMembers(prev =>
                    prev.map(m => {
                        if (m.userId === memberID) return { ...m, role: "OWNER" };
                        if (m.userId === user?.id) return { ...m, role: "MEMBER" };
                        return m;
                    })
                );
            }

        }).catch((e)=>setError("Failed to transfer ownership" + e));   
    };

    const deleteTeam = ()=>{
        setError("");
        teamApi.deleteTeam(Number(id!)).then(res => {
            if(!res.success){
                setError(res.message);
                return;
            }    
            navigate(`/dashboard`);
        }).catch(()=>setError("Failed to delete team!"));
    };
    
    const handleMemberClose = async (addedMember: MemberDto) => {
        if (addedMember) {
            setMembers(prev => [...prev, addedMember]);
        }
    };

    const handleProjectClose = async (addedProject: ProjectDto) => {
        if (addedProject.id!==0) {
            setProjects(prev => [...prev, addedProject]);
        } 
    };

    const handleTeamUpdateClose = async (update: TeamDto) => {
            if (update.id !== -1) {
                setTeam(update);
            } 
        }; 

    const pullData = useCallback(() => {
        projectApi.getAll(Number(id!)).then(async res => {
            setError("");
            if(!res.success)
            {
                setError(res.message);
            }else
            {
                setProjects(res.data!);
            }
        })
        .catch(() => setError("Failed to project info"));
        
        teamApi.getTeamDetails(Number(id!)).then(async res => {
            setError("");
            if(!res.success)
            {
                setError(res.message);
            }else
            {
                setTeam((res.data!)[0]);
                setMembers((res.data!)[1]);

            }
        }).catch((e) => setError("Failed to team info"+e));
    }, [id]);

    useEffect (() => { pullData() }, [pullData]);

    return (
        <div>
            <PageHeader 
                eyebrow="Teams" 
                title="Team Detail" 
                action={
                    <div>
                        <button
                        onClick={() => setShowFormMember(true)}
                        className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                            + Add member
                        </button>
                        <button
                        onClick={() => {deleteTeam();}}
                        className="ml-2 px-4 py-2 rounded-xl bg-[#e74747] hover:bg-[#ff0000] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                            - Delete team
                        </button>
                    </div>
                }/>
            {showFormMember && <AddMemberModal onClose={(member: MemberDto | undefined) => {handleMemberClose(member!); setShowFormMember(false);}} team={team!} />}
            
            {error && (
                <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
                {error}
                </div>
            )}

            <DevTeam team={team!} members={members!} onDeleteMember={deleteMember} onTransferOwnership={transferOwner} onUpdate={handleTeamUpdateClose} />
            

            <div style={{ marginTop: "40px" }} className="mt-6">

                <PageHeader 
                eyebrow="Projects" 
                title=""
                action={
                    <button
                        onClick={() => setShowFormProject(true)}
                        className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                        + Add project
                    </button>
                }/>
                {showFormProject && <AddProjectModal onClose={(member: ProjectDto) => {handleProjectClose(member!); setShowFormProject(false);}} idTeam={(Number)(id!)} />}


                <div className="flex flex-col gap-2">
                    { projects.length === 0 ?
                        <p style={{color: 'gray', fontSize: 15}}>No Available projects.......</p>:
                        projects.map(project => (
                            <ProjectCard onClick={() => navigate(`/teams/${id}/projects/${project.id}`)} project={project} onDelete={deleteProject}/>
                        ))
                    }
                </div>
            </div>

        </div>
    );
}