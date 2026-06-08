import { useState } from "react";
import { taskAssigneeApi } from "../../api_services/tasks/taskAssignee/TaskAssigneeApiService";
import type { Task_Assigness } from "../../models/tasks/Task_Assignees";
 
type AddAssigneeProps ={
    onClose: (created: Task_Assigness) => void;
    idTask: number
}

export function AddAssigneeModal({ onClose, idTask}: AddAssigneeProps) {
  const [ name, setWatcherName ] = useState("");
  const [ endError, setError ] = useState("");


  const handleAddTag = async () => {
    setError("");
    if (!name.trim()) {
      setError("Assignee username cannot be empty.");
      return;
    }

    taskAssigneeApi.addAssignee(idTask, name
    ).then( res=>{
        if(!res.success) setError(res.message);
        else onClose(res.data!);

      }
    ).catch(()=>{setError("Failed to add watcher ")});
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={ () => {onClose({taskId:-1,username: "", userId:-1, assignedAt: new Date(), assignedBy: -1});} }>
      <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        
        <h2 className="text-white font-semibold text-base mb-6">Add Assigne</h2>

        <div className="flex flex-col gap-4">
          {endError && (
          <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
            {endError}
          </div>
      )}

          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">Assignee Name</label>
            <input
              value={name}
              onChange={e => setWatcherName(e.target.value)}
              type="text"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
              placeholder="Enter project name"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={ () => {onClose({taskId:-1,username: "", userId:-1, assignedAt: new Date(), assignedBy: -1});} } className="flex-1 py-3 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
            Cancel
          </button>
          <button onClick={ handleAddTag } className="flex-1 py-3 bg-[#8B8FE8] hover:bg-[#7a7bd6] rounded-xl text-black text-sm font-semibold transition-colors">
            Assign
          </button>
        </div>
        
      </div>
    </div>
  );
}