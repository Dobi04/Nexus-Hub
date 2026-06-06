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
import { ProjectCard } from '../../components/projects/ProjectCard';
import { teamMemberApi } from '../../api_services/teams/team_members/TeamMemberAPIService';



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
        teamMemberApi.deleteMember(memberID, Number(id!)).then(async res =>{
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
        teamMemberApi.changeMemberRole(memberID, Number(id!), "OWNER").then(async res =>{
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
                            <ProjectCard onClick={() => navigate(`/teams/${id}/projects/${project.id}`)} project={project} onDelete={deleteProject} functional = {true}/>
                        ))
                    }
                </div>
            </div>

        </div>
    );
}