import { useState } from "react";
import { PageHeader } from "../../components/ui/UI";
import { CreateTeamModal } from "../../components/teams/CreateTeam";

export default function TeamsPage() {
  const [showForm, setShowForm] = useState(false);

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

      {/* Privremeno — nema timova */}
      <div className="flex flex-col items-center justify-center py-32 gap-3">
        <p className="text-white/25 text-sm">You don't have any teams yet.</p>
        <button
          onClick={() => setShowForm(true)}
          className="text-white/40 text-xs hover:text-white/60 transition-colors"
        >
          Create your first team →
        </button>
      </div>

      {showForm && <CreateTeamModal onClose={() => setShowForm(false)} />}
    </div>
  );
}