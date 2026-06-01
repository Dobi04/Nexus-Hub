import { PageHeader, Spinner, ErrorBox } from "../../components/ui/UI";
import { TeamCard } from "../../components/teams/TeamCard";
import { useEffect, useState } from "react";
import type { TeamDto } from "../../models/team/TeamType";
import type { UserDto } from "../../models/user/UserTypes";
import { teamApi } from "../../api_services/teams/TeamApiService";


export default function AdminTeamsPage() {
    const [teams, setTeams] = useState<[TeamDto, UserDto[]][]>([]);
    const [Loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        teamApi.getAllTeams()
            .then(async res => {
            if (!res.success || !res.data) { setError(res.message); return; }

            const details = await Promise.all<[TeamDto, UserDto[]]>(
                res.data.map(async team => {
                const detailRes = await teamApi.getTeamDetails(team.id);
                if (detailRes.success && detailRes.data) return detailRes.data;
                return [team, []] as [TeamDto, UserDto[]];
                })
            );

            setTeams(details);
            })
            .catch(() => setError("Failed to load teams"))
            .finally(() => setLoading(false));
        }, []);

    return (
        <div>
            <div>
                <PageHeader eyebrow="Admin" title="Teams Management" />

                {Loading && <div className="flex justify-center items-center"><Spinner size={24} /></div>}
                {error && <ErrorBox message={error} />}
                {!Loading && !error && teams.length === 0 && <p className="text-sm text-white/25">No teams found.</p>}
            </div>
            <div className="grid grid-cols-1 gap-4">
                {teams.map((team) => (
                    <TeamCard key={team[0].id} team={team} taskNum={3} imgStretch={false} onClick={() => []} />
                ))}
            </div>
        </div>
    );
}
