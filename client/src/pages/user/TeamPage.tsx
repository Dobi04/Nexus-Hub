import { useState, useEffect } from "react";
import { PageHeader, Table, TableHead, Empty, ErrorBox  } from "../../components/ui/UI";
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
      { id: 1, username: "aleksa" },
      { id: 2, username: "jovana" },
      { id: 3, username: "marko" },
    ],
    tasks: [
      { id: 1, name: "Update button styles" },
      { id: 2, name: "Fix modal spacing" },
      { id: 3, name: "Dark mode audit" },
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
    ],
    tasks: [
      { id: 1, name: "Update button styles" },
      { id: 2, name: "Fix modal spacing" },
      { id: 3, name: "Dark mode audit" },
      { id: 1, name: "Update button styles" },
      { id: 2, name: "Fix modal spacing" },
      { id: 3, name: "Dark mode audit" },
    ],
  },
  {
    id: 4,
    name: "Mobile App",
    members: [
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
        {team.tasks.slice(0, 3).map(task => (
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

export default function TeamsPage() {
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        eyebrow="Teams"
        title="My teams"
        action={
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 rounded-xl bg-[#8B8FE8] hover:bg-[#7a7bd6] text-black text-sm font-semibold transition-colors" style={ {color: "#251c2e"} }>
            + New team
          </button>
        }
      />

      {/* Empty state */}
      {mockTeams.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 gap-3">
          <p className="text-white/25 text-sm">You don't have any teams yet.</p>
          <button
            onClick={() => setShowForm(true)}
            className="text-white/40 text-xs hover:text-white/60 transition-colors"
          >
            Create your first team →
          </button>
        </div>) : (
        <div className="grid grid-cols-1 gap-4">
          {mockTeams.map(team => (
            <TeamCard
              key={team.id}
              team={team}
              onClick={() => navigate(`/teams/${team.id}`)}
            />
          ))}
        </div>)}
    
      {showForm && <CreateTeamModal onClose={() => setShowForm(false)} />}
    </div>
  );
}