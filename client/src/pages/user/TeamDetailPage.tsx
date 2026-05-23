import { useParams } from 'react-router-dom';
import { PageHeader } from '../../components/ui/UI';
import { useState, useEffect, useCallback } from "react";
import { AddMemberModal } from '../../components/teams/AddMember';
import { AddProjectModal } from '../../components/teams/AddProject';
import { useNavigate } from 'react-router-dom';
import { projectApi } from "../../api_services/projects/ProjectApiService";
import { teamApi } from '../../api_services/teams/TeamApiService';
import type { ProjectDto } from '../../models/project/ProjectType';
import type { TeamDto } from '../../models/team/TeamType';
import { DevTeam } from '../../components/teams/DevTeam';
import type { MemberDto } from '../../models/user/MemberType';
import { useAuth } from '../../hooks/auth/useAuthHook';

function ProjectCard({ onClick }: { onClick: () => void }) {
    return (
    <div onClick={onClick}
      className="flex items-center gap-4 rounded-xl border border-white/8 bg-white/2 px-5 py-4 cursor-pointer hover:brightness-110 transition-all">

      {/* Kruzic sa prvim slovom tima */}
      <div className="w-8 h-8 rounded-full bg-white/8 border border-white/10 flex items-center justify-center shrink-0">
        <span className="text-xs text-white/50">W</span>
      </div>

      {/* Informacije */}
      <div className="flex-1">
        <p style={{ color: "#8B8FE8" }} className="text-sm font-medium">Website Redesign</p>
        <p className="text-white/25 text-xs font-mono mt-0.5">Deadline: 20 May 2025</p>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-white/25 text-xs">#1</span>
        <span className="text-white/30 text-xs">In Progress</span>
        <span className="text-white/20 text-xs">→</span>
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
    
    const handleClose = async (addedMember: MemberDto) => {
        if (addedMember) {
            setMembers(prev => [...prev, addedMember]);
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
            {showFormMember && <AddMemberModal onClose={(member: MemberDto | undefined) => {handleClose(member!); setShowFormMember(false);}} team={team!} />}
            
            {/* Empty state */}
            {error && (
                <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
                {error}
                </div>
            )}

            <DevTeam team={team!} members={members!} onDeleteMember={deleteMember} onTransferOwnership={transferOwner} />
            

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
            {showFormProject && <AddProjectModal onClose={()=>{}} />}


                <div className="flex flex-col gap-2">

                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/1`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/2`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/3`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/4`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/5`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/5`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/5`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/5`)} />
                </div>
            </div>

        </div>
    );
}