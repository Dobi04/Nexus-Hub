import { useState, useEffect, useCallback } from "react";
import { PageHeader  } from "../../components/ui/UI";
import { CreateTeamModal } from "../../components/teams/CreateTeam";
import { teamApi } from "../../api_services/teams/TeamApiService";
import type { TeamDto } from '../../models/team/TeamType';
import type { UserDto } from '../../models/user/UserTypes';
import { useNavigate } from "react-router-dom";
import { TeamCard } from "../../components/teams/TeamCard";

export default function TeamsPage() {
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();  
  const [teamsDetails, setTeamsDetails] = useState<[TeamDto,UserDto[]][]>([]);
  const [teams, setTeams] = useState<TeamDto[]>([]);
  const [error, setError] = useState("");

  const pullData = useCallback(() => {
      teamApi.getUserTeams()
      .then(async res => {
        if (!res.success || !res.data) {
          setError(res.message);
          return;
        }

        setTeams(res.data);

        const details: [TeamDto, UserDto[]][] = await Promise.all(
          res.data.map(async team => {
            const detailRes = await teamApi.getTeamDetails(team.id);

            if (detailRes.success && detailRes.data) {
              return detailRes.data;
            }

            return [team, []] as [TeamDto, UserDto[]];
          })
        );

        setTeamsDetails(details);
      })
      .catch(() => setError("Failed to load users"));
  }, []);

  useEffect(() => { pullData(); }, [pullData]);
  
  const handleClose = async (createdSuccessfully: boolean = false) => {
    //privremeno dok se ne upise u bazu treba menjati sta fukcija za create radi da ne moramo da dodatno pozivamo fetch iz baze
    await new Promise(resolve => setTimeout(resolve, 200));
    setShowForm(false);

    if (createdSuccessfully) {
      await pullData();
    }
  };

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
      {error && (
        <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
          {error}
        </div>
      )}
      {teams.length === 0 ? (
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
          {teamsDetails.map(team => (
            <TeamCard
              key={team[0].id}
              team={team}
              taskNum={10}
              onClick={() => navigate(`/teams/${team[0].id}`)}
              imgStretch = {false}
            />
          ))}
        </div>)}

        {showForm && <CreateTeamModal onClose={handleClose}  />}
    </div>
  );
}