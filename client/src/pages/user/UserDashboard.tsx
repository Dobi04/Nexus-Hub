import { useState } from "react";
import { PageHeader } from "../../components/ui/UI";
import { CreateTeamModal } from "../../components/teams/CreateTeam";
import { useNavigate } from "react-router-dom";

type MockMember = { id: number; username: string };
type MockTask = { id: number; name: string };
type MockTeam = {
  id: number;
  name: string;
  members: MockMember[];
  tasks: MockTask[];
};


const mockTeams: MockTeam[] = [
  {
    id: 1,
    name: "Design System",
    members: [
    ],
    tasks: [
    ],
  },
  {
    id: 2,
    name: "Mobile App",
    members: [
      { id: 1, username: "aleksa" },
      { id: 2, username: "jovana" },
      { id: 1, username: "aleksa" },
      { id: 2, username: "jovana" },
      { id: 2, username: "jovana" },
      { id: 1, username: "aleksa" },
      { id: 2, username: "jovana" },
    ],
    tasks: [
      { id: 1, name: "Update button styles" },
      { id: 2, name: "Fix modal spacing" },
      { id: 3, name: "Dark mode audit" },
    ],
  },
  {
    id: 3,
    name: "Mobile App",
    members: [
      { id: 1, username: "aleksa" },
      { id: 2, username: "jovana" },
      { id: 1, username: "aleksa" },
      { id: 2, username: "jovana" },
      { id: 2, username: "jovana" },
      { id: 1, username: "aleksa" },
      { id: 2, username: "jovana" },
    ],
    tasks: [
      { id: 1, name: "Update button styles" },
      { id: 2, name: "Fix modal spacing" },
      { id: 3, name: "Dark mode audit" },
    ],
  },
];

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

function TeamCard({ team, onClick }: { team: MockTeam; onClick: () => void }) {
  return (
    <div onClick={onClick} className="flex flex-col rounded-2xl border border-white/8 bg-white/2 hover:border-white/14 transition-all duration-300 p-6 gap-4 cursor-pointer">
      
      {/* Icon and Name */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center">
          <span className="text-white/60 text-xl font-bold" style={ {color: "#8B8FE8"} }>{team.name[0].toUpperCase()}</span>
        </div>
        <h2 className="text-white font-semibold text-md" style={ {color: "#8B8FE8"} }>{team.name}</h2>
      </div>

      {/* Team members */}
      <div className="flex items-center">
        {team.members.slice(0, 4).map((m, i) => (
          <div key={m.id}
            style={{ marginLeft: i === 0 ? 0 : "5px", zIndex: 4 - i }}
            className="relative w-7 h-7 rounded-full bg-white/8 border border-white/10 flex items-center justify-center"
          >
            <span className="text-[10px] text-white/50">{m.username[0].toUpperCase()}</span>
          </div>
        ))}
      </div>

      {/* Tasks */}
      <div className="flex flex-col gap-1.5 flex-1">
        {team.tasks.slice(0, 10).map(task => (
          <p key={task.id} className="text-white/30 text-xs">— {task.name}</p>
        ))}
      </div>

      {/* Members count */}
      <div className="pt-3 border-t border-white/5">
        <span className="text-white/25 text-xs font-mono">Members: {team.members.length}</span>
      </div>

    </div>
  );
}

export default function UserDashboard() {
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();
  return (
    <div>
      <PageHeader eyebrow="Overview" title="My teams" />

      <div className="grid grid-cols-3 gap-4" style={{ height: "58vh" }}>
        {/* I couldnt find a better way to do it dinamicly, if i ever want to add more cards you will need to ajust a line below */}
        {[1,2,3].map((id) => (
          mockTeams[id-1] ? (
            <TeamCard key={id} team={mockTeams[id-1]} onClick={() => navigate(`/teams/${mockTeams[id-1].id}`)}/>
          ) : (
            <EmptyTeamCard key={id} onClick={() => setShowForm(true)} />
          )
        ))}
      </div>
      {showForm && <CreateTeamModal onClose={() => setShowForm(false)} />}
    </div>
  );
}
