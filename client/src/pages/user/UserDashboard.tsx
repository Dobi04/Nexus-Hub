import { useState, useEffect, useCallback } from "react";
import { PageHeader } from "../../components/ui/UI";
import { CreateTeamModal } from "../../components/teams/CreateTeam";
import type { TeamDto } from '../../models/team/TeamType';
import { teamApi } from "../../api_services/teams/TeamApiService";
import { useNavigate } from "react-router-dom";
import { TeamCard } from "../../components/teams/TeamCard";
import { EmptyTeamCard } from "../../components/teams/EmptyTeamCard";
import type { MemberDto } from "../../models/user/MemberType";
import type { ProjectDto } from "../../models/project/ProjectType";
import { projectWatcherApi } from "../../api_services/projects/project_watcher/ProjectWatcherApiService";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { ProjectCard } from "../../components/projects/ProjectCard";
import type { TaskDto } from "../../models/tasks/TaskType";
import { projectApi } from "../../api_services/projects/ProjectApiService";
import { taskApi } from "../../api_services/tasks/TaskApiService";
import { TaskCardSimple } from "../../components/tasks/TaskCardSimple";

export default function UserDashboard() {
    const [showForm, setShowForm] = useState(false);
    const [teamsDetails, setTeamsDetails] = useState<[TeamDto,MemberDto[]][]>([]);
    const [error, setError] = useState("");
    const [projects, setProjects] = useState<ProjectDto[]>([]);
    const [tasks, setTasks] = useState<TaskDto[]>([]);
    const navigate = useNavigate();
    const { user } = useAuth();
  
    const loadTasks = useCallback(() => {
      setError("");
      setTasks([]);

      teamApi.getUserTeams()
        .then(teamsRes => {
          if (!teamsRes.success) {
            setError(teamsRes.message);
            return Promise.reject();
          }

          const teams = teamsRes.data ?? [];

          return Promise.all(
            teams.map(team => projectApi.getAll(team.id))
          );
        })
        .then(projectResponses => {
          const allProjects = projectResponses
            .filter(r => r.success)
            .flatMap(r => r.data ?? []);

          return Promise.all(
            allProjects.map(project =>
              projectApi.getProjectDetails(Number(project.id))
            )
          );
        })
        .then(projectDetailsResponses => {
          const tasksAll = projectDetailsResponses
            .map(detail => detail.data?.[1] ?? [])
            .flat();

          return Promise.all(
            tasksAll.map((t) =>
              taskApi.getTaskDetails(t.id)
            )
          );
        })
        .then(taskResponses => {
          const matchedTasks: TaskDto[] = [];

          for (const res of taskResponses) {
            if (!res.success || !res.data) continue;

            const task = res.data[0];
            const assignees = res.data[2] ?? [];

            if (assignees.some(a => a.userId === (user?.id ?? -1))) {
              matchedTasks.push(task);
            }
          }

          setTasks(matchedTasks);
        })
        .catch(() => {
          setError("Failed to load tasks");
        });
    }, [user]);

    const pullData = useCallback(() => {
        setError("");
        teamApi.getFullTeamDetails()
        .then(async res => {
          if (!res.success || !res.data) {
            setError(res.message);
            return;
          }
          setTeamsDetails(res.data);
        })
        .catch(() => setError("Failed to load teams"));

        teamApi.getUserTeams().then(teams=>{
                    setProjects([]);
                    setError("");
                    if(!teams.success) setError(teams.message);
        
                    projectWatcherApi.getAllWatcherProject(user!.id, teams.data!).then(res=>{
                        if(!res.success) setError(res.message);
                        setProjects(res.data!);
                    }).catch((e)=>{ setError("Failed to retrieve any project! " + e); })
                }).catch(()=>{setError("Failed to retrieve teams for projects!");})
    }, [user]);


    useEffect(() => {
      const run = async () => {
        await pullData();
        await loadTasks();
      };

      run();
    }, [pullData, loadTasks]);

  const handleClose = async (createdSuccessfully: boolean = false, createdTeam: [TeamDto,MemberDto[]]) => {
    setError("");
    setShowForm(false);

    if (createdSuccessfully) {
      setTeamsDetails(prevTeamsDetails => [...prevTeamsDetails, createdTeam]);
    }
  };

  return (
    <div>
      <div>
        <PageHeader eyebrow="Overview" title="My teams" />

        {error && (
          <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <div className="grid grid-cols-3 gap-4" style={{ height: "58vh" }}>
          {[1,2,3].map((id) => (
            teamsDetails[id-1] ? (
              <TeamCard key={id} team={teamsDetails[id-1]} onClick={() => navigate(`/teams/${teamsDetails[id-1][0].id}`)}  imgStretch = {true}/>
            ) : (
              <EmptyTeamCard key={id} onClick={() => setShowForm(true)} />
            )
          ))}
        </div>      
            {showForm && <CreateTeamModal onClose={handleClose}  />}
      
      </div>
      <div className="mt-10">
        <PageHeader eyebrow="Projects you are watching" title="Projects"/>
        <div className="flex flex-col gap-2">
            {!projects || projects.length === 0 ? (
                <p style={{ color: 'gray', fontSize: 15 }}>
                    Not watching any projects.......
                </p>
            ) : (
                projects.slice(0,5).map(project => (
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
      <div className="mt-6">
            <PageHeader eyebrow="Tasks you are assigned" title="Tasks"></PageHeader>
            <div className="grid grid-cols-3 gap-3 w-full">
                {tasks && tasks.length > 0 ? (
                  tasks.slice(0, 3).map(task => (
                    <div key={task.id} className="w-full">
                      <TaskCardSimple task={task} />
                    </div>
                  ))
                ) : (
                  <div className="col-span-3 flex justify-center">
                    <p className="text-white/25 text-sm">
                      No assigned tasks.
                    </p>
                  </div>
                )}
            </div>
        </div>
    </div>
  );
}
