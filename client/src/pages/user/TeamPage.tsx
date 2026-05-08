import { useState, useEffect } from "react";
import { PageHeader, Table, TableHead, Empty, ErrorBox  } from "../../components/ui/UI";
import { CreateTeamModal } from "../../components/teams/CreateTeam";
import type { TeamDto } from "../../models/team/TeamType";
import { teamApi } from "../../api_services/teams/TeamApiService";

export default function TeamsPage() {
  const [showForm, setShowForm] = useState(false);
  const [teams, setTeams] = useState<TeamDto[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
      teamApi.getAll()
      .then(res => { if (res.success) setTeams(res.data ?? []); else setError(res.message); })
      .catch(() => setError("Failed to load teams"));
  }, []);
  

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

      //ima-nema timova
      return (
        <div>
          {teams.length === 0 ? (
            //no teams
            <div className="flex flex-col items-center justify-center py-32 gap-3">
              <p className="text-white/25 text-sm">You don't have any teams yet.</p>
              <button
                onClick={() => setShowForm(true)}
                className="text-white/40 text-xs hover:text-white/60 transition-colors"
              >
                Create your first team →
              </button>
            </div>
          ) : (
            //ima timova
            <div>
              <PageHeader eyebrow="User" title="Teams" />
              {error && <ErrorBox message={error} />}
              {teams.length === 0 && !error ? <Empty message="No teams found" /> : (
                <Table>
                  <TableHead columns={["ID", "Name"]} />
                  <tbody>
                    {teams.map(u => (
                      <tr key={u.id} className="border-t border-white/4 hover:bg-white/2 transition-colors">
                        <td className="px-5 py-3.5 text-white/30 font-mono text-xs">{u.id}</td>
                        <td className="px-5 py-3.5 text-white/80 text-sm">{u.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </div>
          )}
        </div>
      );

      {showForm && <CreateTeamModal onClose={() => setShowForm(false)} />}
    </div>
  );
}