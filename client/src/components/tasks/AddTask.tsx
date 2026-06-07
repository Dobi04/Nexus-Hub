import { useState } from "react";
import { taskApi } from "../../api_services/tasks/TaskApiService";
import { TaskPriority } from "../../models/tasks/TaskPriority";
import { TaskStatus } from "../../models/tasks/TaskStatus";
import type { ProjectDto } from "../../models/project/ProjectType";
import type { TaskDto } from "../../models/tasks/TaskType";
import { useAuth } from "../../hooks/auth/useAuthHook";

type AddTaskModalProps ={
    onClose: () => void;
    onCreate: (created: TaskDto) => void;
    project: ProjectDto;
}

export function AddTaskModal({ onClose, onCreate, project }: AddTaskModalProps) {
  const [ TaskName, setTaskName ] = useState("");
  const [ description, setDescription ] = useState("");
  const [ priority, setPriority ] = useState<string>(TaskPriority.MEDIUM);
  const [ deadline, setDeadline ] = useState("");
  const [ hours, setHours ] = useState(1);
  const [ endError, setError ] = useState("");
  const { user } = useAuth();

  const handleAddTask = async () => {
    if (!TaskName.trim()) {
      setError("Task name cannot be empty.");
      return;
    }
    if (!deadline) {
      setError("Task must have a deadline.");
      return;
    }
    if((new Date(deadline).getTime() < (new Date()).getTime()))
    {
      setError("Deadline must be in the future");
      return;
    } 
    if((new Date(deadline).getTime() > (new Date(project.deadline)).getTime()))
    {
      setError("Deadline must be before project dealine!");
      return;
    } 

    taskApi.addTask({id: 0,creatorId: user!.id, projectId: project.id, title: TaskName, description: description, priority: priority as TaskPriority, deadline: new Date(deadline), status: TaskStatus.TO_DO, estimatedHours: hours }).then(res=>{
      if(!res.success) return setError(res.message);
      onCreate(res.data!);
      onClose();
    }).catch((e)=>{setError(e)});
    setError("");
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        
        <h2 className="text-white font-semibold text-base mb-6">Add Task</h2>

        <div className="flex flex-col gap-4">
          {endError && (
          <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
            {endError}
          </div>
      )}

          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">Task Name</label>
            <input
              value={TaskName}
              onChange={e => setTaskName(e.target.value)}
              type="text"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
              placeholder="Enter task name"
            />
          </div>

           {/* Description */}
          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">
              Description
            </label>

            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors resize-none"
              placeholder="Enter task description"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">
              Priority
            </label>

            <select
              value={priority}
              onChange={e => setPriority(e.target.value)}
              className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-white/30 transition-colors"
            >
              <option value={TaskPriority.LOW}>{TaskPriority.LOW}</option>
              <option value={TaskPriority.MEDIUM}>{TaskPriority.MEDIUM}</option>
              <option value={TaskPriority.HIGH}>{TaskPriority.HIGH}</option>
              <option value={TaskPriority.CRITICAL}>{TaskPriority.CRITICAL}</option>
            </select>
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">
              Deadline
            </label>

            <input
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              type="date"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-white/30 transition-colors"
            />
          </div>

          {/* Hours */}
          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">
              Estimated Hours
            </label>

            <input
              value={hours}
              onChange={e => setHours(Number(e.target.value))}
              type="number"
              min={1}
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-white/30 transition-colors"
              placeholder="Enter hours"
            />
          </div>
          
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={ onClose } className="flex-1 py-3 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
            Cancel
          </button>
          <button onClick={ handleAddTask } className="flex-1 py-3 bg-[#8B8FE8] hover:bg-[#7a7bd6] rounded-xl text-black text-sm font-semibold transition-colors">
            Add Task
          </button>
        </div>
        
      </div>
    </div>
  );
}