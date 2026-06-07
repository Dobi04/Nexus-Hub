import { useState } from "react";
import type { TaskDto } from "../../models/tasks/TaskType";
import { TaskStatus } from "../../models/tasks/TaskStatus";
import { TaskPriority } from "../../models/tasks/TaskPriority";
import { useNavigate } from "react-router-dom";

type TaskCardProps = {
    task: TaskDto;
    onChangeStatus: (id: number, status: TaskStatus) => void;
    onDelete: (id: number) => void;
};

export function TaskCard({task, onChangeStatus, onDelete}:TaskCardProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

    const getStatusColourBorder = (status: TaskStatus)=>{
        switch(status){
            case TaskStatus.TO_DO: return "border-sky-500/20";
            case TaskStatus.IN_PROGRESS: return "border-yellow-500/20";
            case TaskStatus.DONE: return "border-green-500/20";
        }
    }
    const getStatusColourBackground = (status: TaskStatus)=>{
        switch(status){
            case TaskStatus.TO_DO: return "bg-sky-500/10";
            case TaskStatus.IN_PROGRESS: return "bg-yellow-500/10";
            case TaskStatus.DONE: return "bg-green-500/10";
        }
    }
    const getPriorityColour = (priority: TaskPriority)=>{
        switch(priority){
            case TaskPriority.LOW: return "green";
            case TaskPriority.MEDIUM: return "yellow";
            case TaskPriority.HIGH: return "red";
            case TaskPriority.CRITICAL: return "purple";
        }
    }

  return (
    <div className={`rounded-xl border ${getStatusColourBorder(task.status)} ${getStatusColourBackground(task.status)} p-4 flex flex-col gap-2`}>
      <div className="flex">
        <p className="text-white/70 text-sm font-medium">{task.title}</p>
        <button onClick={() => navigate(`/task/${task.id}`)}
            className="pl-1 pr-1 rounded-xs text-black text-sm font-semibold transition-colors ml-auto" style={ {color: "#251c2e"} }>
            ⚙
        </button>
      </div>
      <p className="text-white/30 text-xs">{task.description}</p>
      <p className="text-white/30 text-xs">{task.estimatedHours}</p>
      <div className="flex items-center gap-2 mt-1 relative">
        <span className="text-white/20 text-xs font-mono">Deadline: {new Date(task.deadline).toDateString()}</span>
        <span className="text-white/25 text-xs font-mono"> | </span>
        <span className={`text-${getPriorityColour(task.priority)}-400/70 text-xs font-mono`}>▶ {task.priority}</span>
        <button onClick={() =>{ setOpen(!open) }} className="p-0.5 rounded bg-[#33c457] hover:bg-[#90dba3] text-black font-semibold transition-colors text-xs ml-auto w-4 pl-1" style={ {color: "white"} }>^</button>
        <button onClick={() =>{ onDelete(task.id)}} className="p-0.5 rounded bg-[#610505] hover:bg-[#9b0505] text-black font-semibold transition-colors text-xs " style={ {color: "#251c2e"} }>🗑️</button>

        {/* Dropdown */}
        {open && (
          //<UpdateTaskModal task = {task} onClose={()=>{setOpen(false)}} onUpdate={onUpdate} project={project}></UpdateTaskModal>
          <div className="absolute bottom-6 left-64 bg-[#0d0d0d] border border-white/10 rounded-xl p-1 flex flex-col gap-0.5 z-10">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 cursor-pointer" onClick={()=>{onChangeStatus(task.id, TaskStatus.TO_DO)}}>
              <span className="text-white/40 text-xs">●</span>
              <span className="text-white/60 text-xs">To Do</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 cursor-pointer" onClick={()=>{onChangeStatus(task.id, TaskStatus.IN_PROGRESS)}}>
              <span className="text-yellow-400/70 text-xs">◑</span>
              <span className="text-white/60 text-xs">In Progress</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 cursor-pointer" onClick={()=>{onChangeStatus(task.id, TaskStatus.DONE)}}>
              <span className="text-green-400/70 text-xs">✓</span>
              <span className="text-white/60 text-xs">Done</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
