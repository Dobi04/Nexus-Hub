import type { TaskDto } from "../../models/tasks/TaskType";
import { TaskStatus } from "../../models/tasks/TaskStatus";
import { TaskPriority } from "../../models/tasks/TaskPriority";
import { useNavigate } from "react-router-dom";

type TaskCardProps = {
    task: TaskDto;
};

export function TaskCardSimple({task}:TaskCardProps) {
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
      </div>
    </div>
  );
}
