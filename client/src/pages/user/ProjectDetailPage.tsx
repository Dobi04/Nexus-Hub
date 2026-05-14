import { AddTaskModal } from "../../components/teams/AddTask";
import { PageHeader } from "../../components/ui/UI";
import { useState } from "react";
import { IconPicker } from "../../components/teams/IconPicker";

function ProjectDetailCard() {
    const [icon, setIcon] = useState("🕮");
    const [showIconPicker, setShowIconPicker] = useState(false);
  return (
    <div className="rounded-2xl border border-white/8 bg-white/2 p-6">
        <div className="flex items-center gap-3">
            <div onClick={() => setShowIconPicker(true)} className="w-13 h-13 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center">
                <span className="text-white/60 text-3xl font-bold" style={ {color: "#8B8FE8"} }>{icon}</span>
            </div>
            {showIconPicker && (
            <IconPicker
                current={icon}
                onSelect={setIcon}
                onClose={() => setShowIconPicker(false)}
            />
            )}
                <PageHeader title="Project Name here" eyebrow="Project ID: 4" />
        </div>

        <div>
            <p className="text-white/70 text-md font-medium">Project Description:</p>
            <p className="text-white/30 text-sm">A group of developers working on the frontend of the application... (newLine works) </p>
        </div>
         
         {/*PRIORITY:
            text-red-400/70 → High              ▲
            text-yellow-400/70 → Medium         ▶ 
            text-green-400/70 → Low             ▼
            */}
         
         {/*STATUS:
            text-yellow-400/70 → In Progress    ◑
            text-green-400/70 → Done            ✓ 
            text-white/40 → To Do               ●
            */}

        <div style={{ marginTop: "10px" }} className="pt-3 border-t border-white/5 flex items-center gap-4">
            <span className="text-white/25 text-xs font-mono">Deadline: Some Date</span>
            <span className="text-white/25 text-xs font-mono">|</span>
            <span className="text-yellow-400/70 text-xs font-mono">● In Progress</span>
            <span className="text-white/25 text-xs font-mono">|</span>
            <span className="text-red-400/70 text-xs font-mono">▲ High</span> 
        </div>
    </div>
  );
}

function TaskCard() {
  const [open, setOpen] = useState(false);

  return (
    <div onClick={() => setOpen(!open)} className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 flex flex-col gap-2">
      <p className="text-white/70 text-sm font-medium">Redesign login page</p>
      <p className="text-white/30 text-xs">Update the login form to match new design system guidelines.</p>
      
      <div className="flex items-center gap-2 mt-1 relative">
        <span className="text-white/20 text-xs font-mono">Deadline: 20 May 2025</span>
        <span className="text-white/25 text-xs font-mono"> | </span>
        <span className="text-yellow-400/70 text-xs font-mono">▶ Medium</span>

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

export default function ProjectDetailPage() {
    const [showForm, setShowForm] = useState(false);
  return (
    <div>
      <PageHeader eyebrow="Projects" title="Project Detail" />
        
        <ProjectDetailCard />

        <div className="mt-6">
            <p className="text-xs text-white/25 font-mono uppercase tracking-widest mb-4">Tasks</p>

            <div className="grid grid-cols-3 gap-4">

                {/* TO DO */}
                <div className="flex flex-col gap-3">
                    <PageHeader title="To Do" eyebrow="3 tasks"/>                    

                    <TaskCard />

                    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 flex flex-col gap-2">
                        <p className="text-white/70 text-sm font-medium">Write API docs</p>
                        <p className="text-white/30 text-xs">Document all endpoints for the new user service.</p>
                        <div>
                            <span className="text-white/20 text-xs font-mono mt-1">Deadline: 25 May 2025</span>
                            <span className="text-white/25 text-xs font-mono"> | </span>
                            <span className="text-red-400/70 text-xs font-mono">▲ High</span> 
                        </div>
                    </div>

                </div>

                {/* IN PROGRESS */}
                <div className="flex flex-col gap-3">
                    <PageHeader title="In Progress" eyebrow="2 tasks"/>

                    <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 flex flex-col gap-2">
                        <p className="text-white/70 text-sm font-medium">Fix sidebar bug</p>
                        <p className="text-white/30 text-xs">Sidebar collapses unexpectedly on smaller screens.</p>
                        <div>
                            <span className="text-white/20 text-xs font-mono mt-1">Deadline: 18 May 2025</span>
                            <span className="text-white/25 text-xs font-mono"> | </span>
                            <span className="text-yellow-400/70 text-xs font-mono">▶ Medium</span>
                        </div>
                    </div>

                    <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 flex flex-col gap-2">
                        <p className="text-white/70 text-sm font-medium">Setup CI pipeline</p>
                        <p className="text-white/30 text-xs">Configure GitHub Actions for automated testing and deployment.</p>
                        <div>
                            <span className="text-white/20 text-xs font-mono mt-1">Deadline: 22 May 2025</span>
                            <span className="text-white/25 text-xs font-mono"> | </span>
                            <span className="text-green-400/70 text-xs font-mono">▼ Low</span>
                        </div>
                    </div>

                </div>

                {/* DONE */}
                <div className="flex flex-col gap-3">
                    <PageHeader title="Done" eyebrow="2 tasks" 
                        action={
                            <button
                                onClick={() => setShowForm(true)}
                                className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                                + Add task
                            </button>
                        }/>
                    {showForm && <AddTaskModal onClose={() => setShowForm(false)} />}

                    <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4 flex flex-col gap-2">
                        <p className="text-white/70 text-sm font-medium">Initialize project</p>
                        <p className="text-white/30 text-xs">Vite + React + TypeScript + Tailwind setup completed.</p>
                        <div>
                            <span className="text-white/20 text-xs font-mono mt-1">Deadline: 10 May 2025</span>
                            <span className="text-white/25 text-xs font-mono"> | </span>
                            <span className="text-yellow-400/70 text-xs font-mono">▶ Medium</span>
                        </div>
                    </div>

                    <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4 flex flex-col gap-2">
                        <p className="text-white/70 text-sm font-medium">Database schema</p>
                        <p className="text-white/30 text-xs">Design and migrate initial database tables for users and teams.</p>
                        <div>
                            <span className="text-white/20 text-xs font-mono mt-1">Deadline: 12 May 2025</span>
                            <span className="text-white/25 text-xs font-mono"> | </span>
                            <span className="text-green-400/70 text-xs font-mono">▼ Low</span> 
                        </div>
                    </div>

                    <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4 flex flex-col gap-2">
                        <p className="text-white/70 text-sm font-medium">Database schema</p>
                        <p className="text-white/30 text-xs">Design and migrate initial database tables for users and teams.</p>
                        <div>
                            <span className="text-white/20 text-xs font-mono mt-1">Deadline: 12 May 2025</span>
                            <span className="text-white/25 text-xs font-mono"> | </span>
                            <span className="text-red-400/70 text-xs font-mono">▲ High</span> 
                        </div>
                    </div>
                </div>
                    

            </div>
        </div>
    </div>
  );
}