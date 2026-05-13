import { useParams } from "react-router-dom";
import { PageHeader } from '../../components/ui/UI';
import { useState } from "react";
import { AddMemberModal } from '../../components/teams/AddMember';

function ProjectCard({ onClick }: { onClick: () => void }) {
  return (
    <div onClick={onClick}
      className="flex items-center gap-4 rounded-xl border border-white/8 bg-white/2 px-5 py-4 cursor-pointer hover:brightness-110 transition-all">

      {/* Kruzic sa prvim slovom tima */}
      <div className="w-8 h-8 rounded-full bg-white/8 border border-white/10 flex items-center justify-center shrink-0">
        <span className="text-xs text-white/50">W</span>
      </div>

      {/* Informacije */}
      <div className="flex-1">
        <p style={{ color: "#8B8FE8" }} className="text-sm font-medium">Website Redesign</p>
        <p className="text-white/25 text-xs font-mono mt-0.5">Deadline: 20 May 2025</p>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-white/25 text-xs">#1</span>
        <span className="text-white/30 text-xs">In Progress</span>
        <span className="text-white/20 text-xs">→</span>
      </div>

    </div>
  );
}

function DevTeam() {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/2 p-6">
        <div className="flex items-center gap-3">
            <div className="w-13 h-13 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center">
                <span className="text-white/60 text-3xl font-bold" style={ {color: "#8B8FE8"} }>☕︎</span>
            </div>
                <PageHeader title="Dev Team" eyebrow="Team ID: 4" />
        </div>

        <div>
            <p className="text-white/70 text-sm font-medium">Team Description:</p>
            <p className="text-white/30 text-xs">A group of developers working on the frontend of the application... (newLine works) </p>
        </div>

        <div style={ { marginTop: "10px" } }  className="flex items-center mb-4">
            <div className="w-9 h-9 rounded-full bg-white/8 border border-white/10 flex items-center justify-center">
                <span className="text-xs text-white/50">A</span>
            </div>
            <div style={{ marginLeft: "5px" }} className="w-9 h-9 rounded-full bg-white/8 border border-white/10 flex items-center justify-center">
                <span className="text-xs text-white/50">J</span>
            </div>
            <div style={{ marginLeft: "5px" }} className="w-9 h-9 rounded-full bg-white/8 border border-white/10 flex items-center justify-center">
                <span className="text-xs text-white/50">M</span>
            </div>
        </div>

        <p className="text-white/25 text-xs font-mono">Members: 3</p>

    </div>
  );
}

export default function TeamDetailPage() {
    const { id } = useParams();
    const [showForm, setShowForm] = useState(false);
    const [selectedProject, setSelectedProject] = useState<number | null>(null);
    return (
        <div>
            <PageHeader 
                eyebrow="Teams" 
                title="Team Detail" 
                action={
                    <button
                    onClick={() => setShowForm(true)}
                    className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                        + Add member
                    </button>
        }/>
            <p className="text-white text-sm"> Team ID: {id}</p>
            {showForm && <AddMemberModal onClose={() => setShowForm(false)} />}
            
            
            <DevTeam />

            <div className="mt-6">
                <p className="text-xs text-white/25 font-mono uppercase tracking-widest mb-4">Projects</p>

                <div className="flex flex-col gap-2">

                    <ProjectCard onClick={() => setSelectedProject(1)} />
                    <ProjectCard onClick={() => setSelectedProject(2)} />
                    <ProjectCard onClick={() => setSelectedProject(3)} />
                    <ProjectCard onClick={() => setSelectedProject(4)} />

                </div>
            </div>


            <div className="mt-6">
                <p className="text-xs text-white/25 font-mono uppercase tracking-widest mb-4">Tasks</p>

                <div className="grid grid-cols-3 gap-4">

                    {/* TO DO */}
                    <div className="flex flex-col gap-3">
                    <PageHeader title="To Do" eyebrow="3 tasks"/>                    

                    <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4 flex flex-col gap-2">
                        <p className="text-white/70 text-sm font-medium">Redesign login page</p>
                        <p className="text-white/30 text-xs">Update the login form to match new design system guidelines.</p>
                        <p className="text-white/20 text-xs font-mono mt-1">Deadline: 20 May 2025</p>
                    </div>

                    <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4 flex flex-col gap-2">
                        <p className="text-white/70 text-sm font-medium">Write API docs</p>
                        <p className="text-white/30 text-xs">Document all endpoints for the new user service.</p>
                        <p className="text-white/20 text-xs font-mono mt-1">Deadline: 25 May 2025</p>
                    </div>

                    </div>

                    {/* IN PROGRESS */}
                    <div className="flex flex-col gap-3">
                    <PageHeader title="In Progress" eyebrow="2 tasks"/>

                    <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 flex flex-col gap-2">
                        <p className="text-white/70 text-sm font-medium">Fix sidebar bug</p>
                        <p className="text-white/30 text-xs">Sidebar collapses unexpectedly on smaller screens.</p>
                        <p className="text-white/20 text-xs font-mono mt-1">Deadline: 18 May 2025</p>
                    </div>

                    <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 flex flex-col gap-2">
                        <p style={{ color: "#8B8FE8" }} className="text-sm font-medium">Setup CI pipeline</p>
                        <p className="text-white/30 text-xs">Configure GitHub Actions for automated testing and deployment.</p>
                        <p className="text-white/20 text-xs font-mono mt-1">Deadline: 22 May 2025</p>
                    </div>

                    </div>

                    {/* DONE */}
                    <div className="flex flex-col gap-3">
                    <PageHeader title="Done" eyebrow="2 tasks"/>

                    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 flex flex-col gap-2">
                        <p style={{ color: "#8B8FE8" }} className="text-sm font-medium">Initialize project</p>
                        <p className="text-white/30 text-xs">Vite + React + TypeScript + Tailwind setup completed.</p>
                        <p className="text-white/20 text-xs font-mono mt-1">Deadline: 10 May 2025</p>
                    </div>

                    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 flex flex-col gap-2">
                        <p style={{ color: "#8B8FE8" }} className="text-sm font-medium">Database schema</p>
                        <p className="text-white/30 text-xs">Design and migrate initial database tables for users and teams.</p>
                        <p className="text-white/20 text-xs font-mono mt-1">Deadline: 12 May 2025</p>
                    </div>

                    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 flex flex-col gap-2">
                        <p style={{ color: "#8B8FE8" }} className="text-sm font-medium">Database schema</p>
                        <p className="text-white/30 text-xs">Design and migrate initial database tables for users and teams.</p>
                        <p className="text-white/20 text-xs font-mono mt-1">Deadline: 12 May 2025</p>
                    </div>

                    </div>

                </div>
            </div>

        </div>
    );
}