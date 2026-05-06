import { useEffect, useState } from "react";
import { PageHeader, Table, TableHead, Empty, ErrorBox } from "../../components/ui/UI";
import { teamApi } from "../../api_services/teams/TeamApiService";
import type { TeamDto } from "../../models/team/TeamType";

export default function UserTeams(){
    const [teams, setTeams] = useState<TeamDto[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        teamApi.getAll()
        .then(res => { if (res.success) setTeams(res.data ?? []); else setError(res.message); })
        .catch(() => setError("Failed to load teams"));
    }, []);
        
    return (
        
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
    )
}