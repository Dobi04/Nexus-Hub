import { useState, useEffect } from "react";
import { IconPicker } from "../icon/IconPicker";
import type { ProjectDto } from "../../models/project/ProjectType";
import { useParams } from "react-router-dom";
import { projectApi } from "../../api_services/projects/ProjectApiService";
import { ProjectPriority } from "../../models/project/ProjectPriority";
import { ProjectStatus } from '../../models/project/ProjectStatus';
import { PageHeader } from "../ui/UI";
import { UpdateProjectModal } from "./UpdateProjec";
import { AddTagModal } from "../tags/AddTagModal"; 
import type { TagDto } from "../../models/tags/TagType";
import type { WatcherDto } from "../../models/watchers/WatcherType";
import { AddWatcherModal } from "../watchers/AddWatcherModal";
import { projectWatcherApi } from "../../api_services/projects/project_watcher/ProjectWatcherApiService";
import { projectTagApi } from "../../api_services/projects/project_tag/ProjectTagApiService";
import { AddTaskModal } from "../teams/AddTask";
import type { TaskDto } from "../../models/tasks/TaskType";
import { TaskStatus } from "../../models/tasks/TaskStatus";

type TaskCardProps = {
    task: TaskDto
};

function TaskCard({task}:TaskCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <div onClick={() => setOpen(!open)} className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 flex flex-col gap-2">
      <p className="text-white/70 text-sm font-medium">{task.title}</p>
      <p className="text-white/30 text-xs">{task.description}</p>
      
      <div className="flex items-center gap-2 mt-1 relative">
        <span className="text-white/20 text-xs font-mono">Deadline: {new Date(task.deadline).toDateString()}</span>
        <span className="text-white/25 text-xs font-mono"> | </span>
        <span className="text-yellow-400/70 text-xs font-mono">▶ {task.priority}</span>

        {/* Dropdown */}
        {open && (
          <div className="absolute bottom-6 left-24 bg-[#0d0d0d] border border-white/10 rounded-xl p-1 flex flex-col gap-0.5 z-10">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 cursor-pointer">
              <span className="text-white/40 text-xs">●</span>
              <span className="text-white/60 text-xs">To Do</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 cursor-pointer">
              <span className="text-yellow-400/70 text-xs">◑</span>
              <span className="text-white/60 text-xs">In Progress</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 cursor-pointer">
              <span className="text-green-400/70 text-xs">✓</span>
              <span className="text-white/60 text-xs">Done</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}



export function ProjectDetailCard() {
    const { projectId } = useParams();
    const [icon, setIcon] = useState("🕮");
    const [showIconPicker, setShowIconPicker] = useState(false);
    const [project, setProject] = useState<ProjectDto>();
    const [tags, setTags] = useState<TagDto[]>([]);
    const [watchers, setWatchers] = useState<WatcherDto[]>([]);
    const [tasks, setTasks] = useState<TaskDto[]>([]);
    const [error, setError] = useState("");
    const [showUpdate, setShowUpdate] = useState(false);
    const [addTagForm, setAddTagForm] = useState(false);
    const [addWatcherForm, setAddWatcherForm] = useState(false);
    const [showTaskForm, setShowTaskForm] = useState(false);

    useEffect(() =>{
        projectApi.getProjectDetails((Number)(projectId!)).then( res => {
            setError("");
            if(!res.success) setError(res.message);
            else{
                setProject(res.data![0]);
                setWatchers(res.data![3]);
                setTags(res.data![2]);
                setTasks(res.data![1]);
                console.log("uzeti taskovi:");
                console.log(res.data![1]);
            }
        }).catch(()=>{ setError("Failed to get project details") });
    }, [projectId])

    const handleProjectClose = async (update: ProjectDto) => {
        if (update.id !== -1) {
            console.log("date: "+project?.deadline);
            setProject(update);
        } 
    };  

    const handleTagClose = async (added: TagDto) => {
            if (added.id !== -1) {
                setTags(prev=> [...prev, added])
            } 
    }; 
    const handleWatcherClose = async (added: WatcherDto) => {
            if (added.projectId !== -1) {
                setWatchers(prev=> [...prev, added])
            } 
    }; 

    const handleTagDelete = async (idTag: number) => {
        projectTagApi.deleteTag((Number)(projectId), idTag).then( res => {
            setError("");
            if(!res.success) setError(res.message);
            else setTags(prev => prev.filter(m => m.id !== idTag));
        }).catch(()=>{setError("Failed to remove tag")});
    }; 

    const handleWatcherRemove = async (watcherUsername: string) => {
        projectWatcherApi.deleteWatcher((Number)(projectId), watcherUsername).then( res => {
            setError("");
            if(!res.success) setError(res.message);
            else setWatchers(prev => prev.filter(m => m.username !== watcherUsername));
        }).catch((e)=>{setError("Failed to remove watcher! " + e)});
    }; 

    const findAnyTask = (tasks: TaskDto[], staus: TaskStatus) =>{
        const rightTasks = tasks.filter(x=>x.status == staus);
        if(rightTasks.length === 0) return false;
        return true;
    }

  return (
    <div>
        {error && (
            <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
                {error}
            </div>
        )}
        {showUpdate && <UpdateProjectModal onClose={(update: ProjectDto) => {handleProjectClose(update!); setShowUpdate(false);}} project={project!} />}
        <div className="rounded-2xl border border-white/8 bg-white/2 p-6"  onClick={()=> setShowUpdate(true)}>
            <div className="flex items-center gap-3">
                <div onClick={(e) => {e.stopPropagation(); setShowIconPicker(true);}} className="w-13 h-13 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center">
                    <span className="text-white/60 text-3xl font-bold" style={ {color: "#8B8FE8"} }>{icon}</span>
                </div>
                {showIconPicker && (
                <IconPicker
                    current={icon}
                    onSelect={setIcon}
                    onClose={() => setShowIconPicker(false)}
                />
                )}
                    <PageHeader title={project?.name? project!.name: ""} eyebrow={`Project Name:`} />
            </div>

            <div>
                <p className="text-white/70 text-md font-medium">Project Description:</p>
                <p className="text-white/30 text-sm">{project?.description}</p>
            </div>

            <div style={{ marginTop: "10px" }} className="pt-3 border-t border-white/5 flex items-center gap-4">
                <span className="text-white/25 text-xs font-mono">Deadline: {new Date(project?.deadline?? new Date()).toLocaleDateString("en-US")}</span>
                <span className="text-white/25 text-xs font-mono">|</span>           
                {
                (() => {
                    switch (project?.status) {
                    case ProjectStatus.ACTIVE:
                        return <span className="text-yellow-400/70 text-xs font-mono">● ACTIVE</span> 
                    case ProjectStatus.COMPLETED:
                        return <span className="text-green-400/70 text-xs font-mono">✓ COMPLETED</span> 
                    case ProjectStatus.ON_HOLD:
                        return <span className="text-red-400/70 text-xs font-mono">▲ ON_HOLD</span> 
                    case ProjectStatus.PLANNING:
                        return <span className="text-purple-400/70 text-xs font-mono">✱ PLANNING</span> 
                    default:
                        return <span className="text-yellow-400/70 text-xs font-mono">● ACTIVE</span> 
                    }
                })()
                }
                <span className="text-white/25 text-xs font-mono">|</span>
                {
                (() => {
                    switch (project?.priority) {
                    case ProjectPriority.LOW:
                        return <span className="text-green-400/70 text-xs font-mono">▼ Low</span> 
                    case ProjectPriority.MEDIUM:
                        return <span className="text-yellow-400/70 text-xs font-mono">▶ Medium</span> 
                    case ProjectPriority.HIGH:
                        return <span className="text-red-400/70 text-xs font-mono">▲ High</span> 
                    case ProjectPriority.CRITICAL:
                        return <span className="text-purple-400/70 text-xs font-mono">✱ Critical</span> 
                    default:
                        return <span className="text-yellow-400/70 text-xs font-mono">▶ Medium</span> 
                    }
                })()
                }
            </div>
        </div>

        {/* tags */}
        <div className="rounded-2xl border border-white/8 bg-white/2 p-3 pl-6 mt-2 overflow-x-auto flex flex-nowrap">
            <p className="text-white/70 text-md font-medium mb-2 mr-2">Project Tags:</p>
        
            <div className="flex flex-nowrap gap-2 w-max">
                {tags?.length===0?
                    <p className="whitespace-nowrap px-3 py-1 rounded-lg  text-white/60 text-sm">No current tags available </p>
                    :
                    <div className="flex flex-nowrap gap-2 w-max">
                        {tags?.map(res=>(
                            <p className="whitespace-nowrap px-3 py-1 rounded-lg bg-white/5 text-white/60 text-sm h-8"> {res.name}
                            <button className=" ml-2" onClick={()=>{handleTagDelete(res.id)}}>
                                ✖
                            </button>
                            </p>
                        ))}
                    </div>
                }
                    
            </div>
            <button
                onClick={() => setAddTagForm(true)}
                    className="px-2 py-1 rounded-xl pt-0 bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors ml-auto h-8" style={ {color: "#251c2e", fontSize: 20} }>
                    +
            </button>
            { addTagForm && <AddTagModal onClose={(add: TagDto) => {handleTagClose(add!); setAddTagForm(false);}} idProj={(Number)(projectId)}/> }
        </div>
        
        {/* watchers */}
        <div className="rounded-2xl border border-white/8 bg-white/2 p-3 pl-6 mt-2 overflow-x-auto flex flex-nowrap">
            <p className="text-white/70 text-md font-medium mb-2 mr-2">Project Watchers:</p>
        
            <div className="flex flex-nowrap gap-2 w-max">
                {watchers?.length===0?
                    <p className="whitespace-nowrap px-3 py-1 rounded-lg  text-white/60 text-sm">No current watcher </p>
                    :
                    <div className="flex flex-nowrap gap-2 w-max">
                        {watchers?.map(res=>(
                            <p className="whitespace-nowrap px-3 py-1 rounded-lg bg-white/5 text-white/60 text-sm h-8"> {res.username}
                            <button className=" ml-2" onClick={()=>{handleWatcherRemove(res.username)}}>
                                ✖
                            </button>
                            </p>
                        ))}
                    </div>
                }
                    
            </div>
            <button
                onClick={() => setAddWatcherForm(true)}
                    className="px-2 py-1 rounded-xl pt-0 bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors ml-auto h-8" style={ {color: "#251c2e", fontSize: 20} }>
                    +
            </button>
            { addWatcherForm && <AddWatcherModal onClose={(add: WatcherDto) => {handleWatcherClose(add!); setAddWatcherForm(false);}} idProj={(Number)(projectId)}/> }
        </div>


        {/* Tasks */}
        <div className="mt-6">
            <p className="text-xs text-white/25 font-mono uppercase tracking-widest mb-4">Tasks</p>

            <div className="grid grid-cols-3 gap-4  h-auto">

                {/* TO DO */}
                <div className="flex flex-col gap-3 h-auto">
                    <PageHeader title="To Do" eyebrow="3 tasks"/>                    

                    { (tasks != null && findAnyTask(tasks,TaskStatus.TO_DO))? ( 
                        <div className="flex flex-col justify-center">
                            {tasks.map(task => (<TaskCard task ={task} ></TaskCard> ))}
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
                    <PageHeader title="In Progress" eyebrow="2 tasks"/>

                    { (tasks != null && findAnyTask(tasks,TaskStatus.IN_PROGRESS))? ( 
                        <div className="flex flex-col justify-center">
                            {tasks.map(task => (<TaskCard task ={task} ></TaskCard> ))}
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
                    <PageHeader title="Done" eyebrow="2 tasks"                        
                        action={
                            <button
                                onClick={() => setShowTaskForm(true)}
                                className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                                + Add task
                            </button>
                        }/>
                    {showTaskForm && <AddTaskModal onClose={() => setShowTaskForm(false)} project={project!} />}

                    { (tasks != null && findAnyTask(tasks,TaskStatus.DONE))? ( 
                        <div className="flex flex-col justify-center">
                            {tasks.map(task => (<TaskCard task ={task} ></TaskCard> ))}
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