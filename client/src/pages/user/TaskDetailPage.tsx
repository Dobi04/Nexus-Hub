import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PageHeader } from "../../components/ui/UI";
import { taskApi } from "../../api_services/tasks/TaskApiService";
import { taskAssigneeApi } from "../../api_services/tasks/taskAssignee/TaskAssigneeApiService";
import { taskCommentApi } from "../../api_services/tasks/taskComment/TaskCommentApiService";
import type { TaskDto } from "../../models/tasks/TaskType";
import { TaskStatus } from "../../models/tasks/TaskStatus";
import { TaskPriority } from "../../models/tasks/TaskPriority";
import { UpdateTaskModal } from "../../components/tasks/UpdateTask";
import { AddAssigneeModal } from "../../components/task_assignee/AddAssigneeModal";
import type { Task_Assigness } from "../../models/tasks/Task_Assignees";
import type { Task_Comments } from "../../models/tasks/Task_Comments";

export default function TaskDetailPage() {
  const { id } = useParams();
  const [showUpdate, setShowUpdate] = useState(false);
  const [newCommentText, setNewCommentText] = useState("");
  const [error, setError] = useState("");
  const [task, setTask] = useState<TaskDto>();
  const [taskAssignees, setTaskAssignees] = useState<Task_Assigness[]>([]);
  const [taskComments, setTaskComments] = useState<Task_Comments[]>([]);
  const [addAssignee, setAddAssignee] = useState(false);

  useEffect(()=>{
    taskApi.getTaskDetails(Number(id)).then(res=>{
        if(!res.success) return setError(res.message);

        setTask(res.data?.[0]);
        setTaskAssignees(res.data?.[2]??[]);
        setTaskComments(res.data?.[1]??[]);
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
      const res = await taskAssigneeApi.deleteAssignee(task!.id, user_id);
  
      setError("");
  
      if (!res.success) {
        setError(res.message);
        return;
      }
  
      setTaskAssignees(prev => prev.filter(w => w.userId !== user_id));
    };

    const handleCommentClose = async (content: string) => {
        setError("");

        if (content.trim().length === 0) return setError("Write an actual comment");

        try {
            const addedComment = await taskCommentApi.addComment(task!.id, content);

            if (!addedComment.success) return setError(addedComment.message);
            
            setTaskComments(prev => [...prev, addedComment.data!]);
            setNewCommentText("");

        } catch {setError("Failed to add comment");}
    };

    const deleteComment = async(id: number) => { 
            setError("");
            taskCommentApi.deleteComment(task!.id,id).then(async res =>{
                if(!res.success)
                {
                    setError(res.message);
                }else
                {
                    setTaskComments(prev => prev.filter(m => m.id !== id));
                }
    
            }).catch(()=>setError("Failed to remove project"));   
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
                            + Update task
                        </button>}/>
        { showUpdate && <UpdateTaskModal task = {task!} onClose={()=>{setShowUpdate(false)}} onUpdate={handleTaskUpdate} ></UpdateTaskModal>}

        <div className="rounded-2xl border border-white/8 bg-white/2 p-6">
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
            <p className="text-white/70 text-md font-medium mb-2 mr-2">Task Assignees:</p>
        
            <div className="flex flex-nowrap gap-2 w-max">
                {taskAssignees?.length===0?
                    <p className="whitespace-nowrap px-3 py-1 rounded-lg  text-white/60 text-sm">No current assignees </p>
                    :
                    <div className="flex flex-nowrap gap-2 w-max">
                        {taskAssignees?.map(res=>(
                            <p className="whitespace-nowrap px-3 py-1 rounded-lg bg-white/5 text-white/60 text-sm h-8"> {res.username}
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

        {/* write comment space */}
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-2 mt-3">
                <input
                    value={newCommentText}
                    onChange={e => setNewCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-white/25 focus:outline-none"
                />

                <button
                    className="px-4 py-2 rounded-lg bg-[#8B8FE8] hover:bg-[#7a7bd6] text-sm font-semibold transition-colors"
                    style={{ color: "#251c2e" }}
                    onClick={()=>{handleCommentClose(newCommentText)}}>
                    Post
                </button>

            </div>

        {/* comments */}
        <div className="mt-5 overflow-x-auto flex flex-col">
            <div className="flex flex-nowrap">
                <p className="text-white/70 text-md font-medium mr-2">Task Comments:</p>
            </div>
            
            {taskComments.length === 0 ?  <p className="whitespace-nowrap px-3 py-1 rounded-lg  text-white/60 text-sm mr-auto ml-auto">... no comments ...</p> : 
            <div className="mt-0.5">
                { taskComments.map(comment => (
                    <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex flex-col gap-2 mt-3">
                        <div className="flex items-center justify-between">
                            <p className="text-white/70 text-sm font-medium">
                                Comment by: {comment.username}
                            </p>

                            <p className="text-white/20 text-xs font-mono ml-auto mr-1">
                             Posted: {new Date(comment.createdAt).toLocaleDateString()}
                            </p>
                            <button onClick={(e) => {
                                e.stopPropagation();
                                deleteComment(comment.id);}}
                                className="px-1 py-0.5  rounded-xl font-bold text-black text-s transition-colors" style={ {color: "white"} }>
                                X
                            </button>
                        </div>

                        <p className="text-white/40 text-sm leading-relaxed">
                            {comment.content}
                        </p>
                    </div>
                )) }
            </div>}
        </div>
    </div>
  );
}