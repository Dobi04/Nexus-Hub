import { PageHeader } from "../../components/ui/UI";
import { useNavigate } from "react-router-dom"
import { useEffect, useState } from "react";
import { useAuth } from '../../hooks/auth/useAuthHook';
import { teamApi } from "../../api_services/teams/TeamApiService";
import { TaskCardSimple } from '../../components/tasks/TaskCardSimple';
import { TaskStatus } from "../../models/tasks/TaskStatus";
import type { TaskDto } from "../../models/tasks/TaskType";
import { taskApi } from "../../api_services/tasks/TaskApiService";
import { projectApi } from "../../api_services/projects/ProjectApiService";

export default function ProjectAssignedTasks() {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [tasks, setTasks] = useState<TaskDto[]>([]);
    const { user } = useAuth();

    useEffect(()=>{
        teamApi.getUserTeams().then(teams=>{
            setTasks([]);
            setError("");
            if(!teams.success) setError(teams.message);

            teams.data!.map(team=>{
                projectApi.getAll(team.id).then(res=>{
                    if(!res.success) setError(res.message);
                    res.data!.map(project => {
                        taskApi.getTaskDetails(Number(project.id)).then(taskDetails=>{
                            if(!taskDetails.success) return setError(res.message);

                            if((taskDetails.data?.[2]??[]).some(assignee => assignee.userId === user?.id)) setTasks(prev => [...prev,taskDetails.data![0]])
                        }).catch(()=>{setError("Failed to get task info");});
                    });
                }).catch((e)=>{ setError("Failed to retrieve any project! " + e); })                
            })

        }).catch(()=>{setError("Failed to retrieve teams for projects!");})
    },[user])

    const findAnyTask = (tasks: TaskDto[], status: TaskStatus) => {
        return tasks.some(t => t.status === status);
    };

  return (
    <div>
        <PageHeader eyebrow="Tasks you are assigned" title="Tasks" action = {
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

        <div className="mt-6">
            <p className="text-xs text-white/25 font-mono uppercase tracking-widest mb-4">Tasks</p>

            <div className="grid grid-cols-3 gap-4  h-auto">

                {/* TO DO */}
                <div className="flex flex-col gap-3 h-auto">
                    <PageHeader title="To Do" eyebrow={`${tasks.filter(task => task.status===TaskStatus.TO_DO).length} tasks`}/>                    

                    { (tasks != null && findAnyTask(tasks,TaskStatus.TO_DO))? ( 
                        <div className="flex flex-col justify-center gap-3">
                            {tasks.map(task => task.status===TaskStatus.TO_DO && (<TaskCardSimple task ={task} /> ))}
                        </div>
                        ) : (
                            <div className="flex justify-center">
                                <p className="text-white/25 text-sm">
                                    No "TO DO" tasks.
                                </p>
                            </div>
                        ) }
                </div>

                {/* IN PROGRESS */}
                <div className="flex flex-col gap-3  h-auto">
                    <PageHeader title="In Progress" eyebrow={`${tasks.filter(task => task.status===TaskStatus.IN_PROGRESS).length} tasks`}/>

                    { (tasks != null && findAnyTask(tasks,TaskStatus.IN_PROGRESS))? ( 
                        <div className="flex flex-col justify-center gap-3">
                            {tasks.map(task => task.status===TaskStatus.IN_PROGRESS && (<TaskCardSimple task ={task} /> ))}
                        </div>
                        ) : (
                            <div className="flex justify-center">
                                <p className="text-white/25 text-sm">
                                    No "IN PROGRESS" tasks.
                                </p>
                            </div>
                    ) }

                </div>

                {/* DONE */}
                <div className="flex flex-col gap-3  h-auto">
                    <PageHeader title="Done" eyebrow={`${tasks.filter(task => task.status===TaskStatus.DONE).length} tasks`} />
                    { (tasks != null && findAnyTask(tasks,TaskStatus.DONE))? ( 
                        <div className="flex flex-col justify-center gap-3">
                            {tasks.map(task => task.status===TaskStatus.DONE && (<TaskCardSimple task ={task} /> ))}
                        </div>
                        ) : (
                            <div className="flex justify-center">
                                <p className="text-white/25 text-sm">
                                    No "DONE" tasks.
                                </p>
                            </div>
                        ) }
                </div>
            </div>
        </div>
    </div>
  );
}