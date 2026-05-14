import { useParams } from 'react-router-dom';
import { PageHeader } from '../../components/ui/UI';
import { useState } from "react";
import { AddMemberModal } from '../../components/teams/AddMember';
import { AddProjectModal } from '../../components/teams/AddProject';
import { useNavigate } from 'react-router-dom';
import { IconPicker } from '../../components/teams/IconPicker';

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
    const [showIconPicker, setShowIconPicker] = useState(false);
    const [icon, setIcon] = useState("☕︎");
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

        <div className="pt-3 border-t border-white/5">
            <span className="text-white/25 text-xs font-mono">Members: 3</span>
        </div>

    </div>
  );
}

export default function TeamDetailPage() {
    const { id } = useParams();
    const [showForm, setShowForm] = useState(false);
    const navigate = useNavigate();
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
            

            <div style={{ marginTop: "40px" }} className="mt-6">

                <PageHeader 
                eyebrow="Projects" 
                title=""
                action={
                    <button
                    onClick={() => setShowForm(true)}
                    className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
                        + Add project
                    </button>
                }/>
            {showForm && <AddProjectModal onClose={() => setShowForm(false)} />}


                <div className="flex flex-col gap-2">

                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/1`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/2`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/3`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/4`)} />
                    <ProjectCard onClick={() => navigate(`/teams/${id}/projects/5`)} />
                </div>
            </div>

        </div>
    );
}