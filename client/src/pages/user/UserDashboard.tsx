import { useState } from "react";
import { PageHeader } from "../../components/ui/UI";
import { CreateTeamModal } from "../../components/teams/CreateTeam";

function EmptyTeamCard({ onClick }: {onClick: () => void}) {
  return (
    <div onClick={onClick} className="flex flex-col items-center justify-center h-full rounded-2xl border border-dashed border-white/10 bg-white/2 hover:border-white/20 hover:bg-white/3 transition-all duration-300 group">
      <div className="w-12 h-12 rounded-xl bg-[#1A1D3D] border border-[#8B8FE8]/40 flex items-center justify-center group-hover:bg-[#8B8FE8]/60 transition-all duration-300">
        <span className="text-[#8B8FE8] text-3xl font-bold">+</span>
      </div>
      <span className="text-white/20 text-xs mt-3">Create a team</span>
    </div>
  );
}

export default function UserDashboard() {
  const [showForm, setShowForm] = useState(false);
  return (
    <div>
      <PageHeader eyebrow="Overview" title="My teams" />

      <div className="grid grid-cols-3 gap-4" style={{ height: "58vh" }}>
        
        <EmptyTeamCard onClick={() => setShowForm(true)}/>
        <EmptyTeamCard onClick={() => setShowForm(true)}/>
        <EmptyTeamCard onClick={() => setShowForm(true)}/>
      </div>
      {showForm && <CreateTeamModal onClose={() => setShowForm(false)} />}
    </div>
  );
}
