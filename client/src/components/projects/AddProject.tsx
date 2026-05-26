import { useState } from "react";
import { createProjectDto, type ProjectDto } from "../../models/project/ProjectType";
import { projectApi } from "../../api_services/projects/ProjectApiService";
import { ProjectStatus } from "../../models/project/ProjectStatus";
import { ProjectPriority } from "../../models/project/ProjectPriority";

type AddProjectProps ={
    onClose: (createdProj: ProjectDto) => void;
    idTeam: number
}

export function AddProjectModal({ onClose, idTeam}: AddProjectProps) {
  const [ ProjectName, setProjectName ] = useState("");
  const [ description, setDescription ] = useState("");
  const [ priority, setPriority ] = useState("Medium");
  const [ deadline, setDeadline ] = useState("");
  const [ endError, setError ] = useState("");


  const handleAddProject = async () => {
    setError("");
    if (!ProjectName.trim()) {
      setError("Project name cannot be empty.");
      return;
    }
    if (!deadline) {
      setError("Project must have a deadline.");
      return;
    }
    if((new Date(deadline).getTime() < (new Date()).getTime()))
    {
      setError("Deadline must be in the future");
      return;
    } 
    projectApi.add(idTeam, {id:0, teamId: idTeam, name: ProjectName, description: description, deadline: new Date(deadline), status: ProjectStatus.PLANNING, priority: priority as ProjectPriority}
    ).then( res=>{
        if(!res.success) setError(res.message);
        else onClose(res.data!);

      }
    ).catch(()=>{setError("Failed to create project ")});
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={ () => {onClose(createProjectDto());} }>
      <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        
        <h2 className="text-white font-semibold text-base mb-6">Add Project</h2>

        <div className="flex flex-col gap-4">
          {endError && (
          <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
            {endError}
          </div>
      )}

          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">Project Name</label>
            <input
              value={ProjectName}
              onChange={e => setProjectName(e.target.value)}
              type="text"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
              placeholder="Enter project name"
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
              placeholder="Enter project description"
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
              <option value={ProjectPriority.LOW}>{ProjectPriority.LOW}</option>
              <option value={ProjectPriority.MEDIUM}>{ProjectPriority.MEDIUM}</option>
              <option value={ProjectPriority.HIGH}>{ProjectPriority.HIGH}</option>
              <option value={ProjectPriority.CRITICAL}>{ProjectPriority.CRITICAL}</option>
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
          
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={ () => {onClose(createProjectDto());} } className="flex-1 py-3 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
            Cancel
          </button>
          <button onClick={ handleAddProject } className="flex-1 py-3 bg-[#8B8FE8] hover:bg-[#7a7bd6] rounded-xl text-black text-sm font-semibold transition-colors">
            Add Project
          </button>
        </div>
        
      </div>
    </div>
  );
}