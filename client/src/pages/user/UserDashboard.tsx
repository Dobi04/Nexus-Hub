import { useState, useEffect, useCallback } from "react";
import { PageHeader } from "../../components/ui/UI";
import { CreateTeamModal } from "../../components/teams/CreateTeam";
import type { TeamDto } from '../../models/team/TeamType';
import type { UserDto } from '../../models/user/UserTypes';
import { teamApi } from "../../api_services/teams/TeamApiService";
import { useNavigate } from "react-router-dom";
import { TeamCard } from "../../components/teams/TeamCard";
import { EmptyTeamCard } from "../../components/teams/EmptyTeamCard";

export default function UserDashboard() {
    const [showForm, setShowForm] = useState(false);
    const [teamsDetails, setTeamsDetails] = useState<[TeamDto,UserDto[]][]>([]);
    const [error, setError] = useState("");
    const navigate = useNavigate();
  
    const pullData = useCallback(() => {
        teamApi.getFullTeamDetails()
        .then(async res => {
          if (!res.success || !res.data) {
            setError(res.message);
            return;
          }
          setTeamsDetails(res.data);
        })
        .catch(() => setError("Failed to load teams"));
    }, []);

  useEffect(() => { pullData(); }, [pullData]);

  const handleClose = async (createdSuccessfully: boolean = false, createdTeam: [TeamDto,UserDto[]]) => {
    setShowForm(false);

    if (createdSuccessfully) {
      setTeamsDetails(prevTeamsDetails => [...prevTeamsDetails, createdTeam]);
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Overview" title="My teams" />

      {error && (
        <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-3 gap-4" style={{ height: "58vh" }}>
        {[1,2,3].map((id) => (
          teamsDetails[id-1] ? (
            <TeamCard key={id} team={teamsDetails[id-1]} taskNum = {3} onClick={() => navigate(`/teams/${teamsDetails[id-1][0].id}`)}  imgStretch = {true}/>
          ) : (
            <EmptyTeamCard key={id} onClick={() => setShowForm(true)} />
          )
        ))}
      </div>      
          {showForm && <CreateTeamModal onClose={handleClose}  />}
    </div>
  );
}
