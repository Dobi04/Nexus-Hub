import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PageHeader } from "../../components/ui/UI";
import { taskApi } from "../../api_services/tasks/TaskApiService";
import type { TaskDto } from "../../models/tasks/TaskType";
import { TaskStatus } from "../../models/tasks/TaskStatus";
import { TaskPriority } from "../../models/tasks/TaskPriority";
import { UpdateTaskModal } from "../../components/tasks/UpdateTask";
import { AddAssigneeModal } from "../../components/task_assignee/AddAssigneeModal";
import type { Task_Assigness } from "../../models/tasks/Task_Assignees";

export function TaskDetailPage() {
  const { id } = useParams();
  const [showUpdate, setShowUpdate] = useState(false);
  const [error, setError] = useState("");
  const [task, setTask] = useState<TaskDto>();
  const [taskAssignees, setTaskAssignees] = useState<Task_Assigness[]>([]);
  const [addAssignee, setAddAssignee] = useState(false);

  useEffect(()=>{
    taskApi.getTaskDetails(Number(id)).then(res=>{
        if(!res.success) return setError(res.message);

        setTask(res.data?.[0]);
            



        setError("");
    }).catch(()=>{setError("Failed to get task info");});
  },[id])

 const handleTaskUpdate = (update: TaskDto) => {
    if (update.id !== -1) {
      setTask(update);
    }
  };

  const handleAssigneeClose = (added: Task_Assigness) => {
      if (added.userId !== -1) {setTaskAssignees(prev => [...prev, added]);}
  };

  const handleAssigneeRemove = async (user_id: number) => {
      const res = await taskApi.deleteAssignee(task!.id, user_id);
  
      setError("");
  
      if (!res.success) {
        setError(res.message);
        return;
      }
  
      setTaskAssignees(prev => prev.filter(w => w.userId !== user_id));
    };

  return (
    <div>
        {error && (
            <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
                {error}
            </div>
        )}
        <PageHeader eyebrow="Tasks" title="Task Detail" action={
                        <button
                        onClick={() => setShowUpdate(true)}
                        className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                            + Update project
                        </button>}/>
        { showUpdate && <UpdateTaskModal task = {task!} onClose={()=>{setShowUpdate(false)}} onUpdate={handleTaskUpdate} ></UpdateTaskModal>}

        <div className="rounded-2xl border border-white/8 bg-white/2 p-6"  onClick={()=> setShowUpdate(true)}>
            <div className="flex items-center gap-3">
                <PageHeader title={task?.title? task!.title: ""} eyebrow={`Task Title:`} />
            </div>

            <div className="mb-2">
                <p className="text-white/70 text-md font-medium">Task Description:</p>
                <p className="text-white/30 text-sm">{task?.description}</p>
            </div>

            <div style={{ marginTop: "10px" }} className="pt-3 border-t border-white/5 flex items-center gap-4">
                <span className="text-white/25 text-xs font-mono">Deadline: {new Date(task?.deadline?? new Date()).toLocaleDateString("en-US")}</span>
                <span className="text-white/25 text-xs font-mono">|</span>           
                {
                (() => {
                    switch (task?.status) {
                    case TaskStatus.TO_DO:
                        return <span className="text-yellow-400/70 text-xs font-mono">● TO_DO</span> 
                    case TaskStatus.DONE:
                        return <span className="text-green-400/70 text-xs font-mono">✓ DONE</span> 
                    case TaskStatus.IN_PROGRESS:
                        return <span className="text-red-400/70 text-xs font-mono">▲ IN_PROGRESS</span> 
                    default:
                        return <span className="text-yellow-400/70 text-xs font-mono">● ACTIVE</span> 
                    }
                })()
                }
                <span className="text-white/25 text-xs font-mono">|</span>
                {
                (() => {
                    switch (task?.priority) {
                    case TaskPriority.LOW:
                        return <span className="text-green-400/70 text-xs font-mono">▼ Low</span> 
                    case TaskPriority.MEDIUM:
                        return <span className="text-yellow-400/70 text-xs font-mono">▶ Medium</span> 
                    case TaskPriority.HIGH:
                        return <span className="text-red-400/70 text-xs font-mono">▲ High</span> 
                    case TaskPriority.CRITICAL:
                        return <span className="text-purple-400/70 text-xs font-mono">✱ Critical</span> 
                    default:
                        return <span className="text-yellow-400/70 text-xs font-mono">▶ Medium</span> 
                    }
                })()
                }
            </div>
        </div>

        {/* assignees */}
        <div className="rounded-2xl border border-white/8 bg-white/2 p-3 pl-6 mt-2 overflow-x-auto flex flex-nowrap">
            <p className="text-white/70 text-md font-medium mb-2 mr-2">Project Watchers:</p>
        
            <div className="flex flex-nowrap gap-2 w-max">
                {taskAssignees?.length===0?
                    <p className="whitespace-nowrap px-3 py-1 rounded-lg  text-white/60 text-sm">No current watcher </p>
                    :
                    <div className="flex flex-nowrap gap-2 w-max">
                        {taskAssignees?.map(res=>(
                            <p className="whitespace-nowrap px-3 py-1 rounded-lg bg-white/5 text-white/60 text-sm h-8"> {res.userId}
                            <button className=" ml-2" onClick={()=>{handleAssigneeRemove(res.userId)}}>
                                ✖
                            </button>
                            </p>
                        ))}
                    </div>
                }
                    
            </div>
            <button
                onClick={() => setAddAssignee(true)}
                    className="px-2 py-1 rounded-xl pt-0 bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors ml-auto h-8" style={ {color: "#251c2e", fontSize: 20} }>
                    +
            </button>
            { addAssignee && <AddAssigneeModal onClose={(add: Task_Assigness) => {handleAssigneeClose(add!); setAddAssignee(false);}} idTask={(Number)(id)}/> }
        </div>
    </div>
  );
}