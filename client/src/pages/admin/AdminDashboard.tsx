import { useEffect, useState } from "react";
import { auditApi } from "../../api_services/audit/AuditApiService";
import { ErrorBox, PageHeader, Spinner, StatCard } from "../../components/ui/UI";
import { useNavigate } from "react-router-dom";
import type { AuditLogDto } from "../../models/audit/AuditLogType";
import { usersApi } from "../../api_services/users/UsersAPIService";
import { teamApi } from "../../api_services/teams/TeamApiService";
import { projectApi } from "../../api_services/projects/ProjectApiService";

// TODO: Replace with your domain-specific admin dashboard content
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<number>(0);
  const [teams, setTeams] = useState<number>(0);
  const [auditLogs, setAuditLogs] = useState<AuditLogDto[]>([]);
  const [projects, setProjects] = useState<number>(0);
  
  const [Loading, setLoading] = useState(true);
  const [error, setError] = useState("");

      useEffect(() => {
        usersApi.getAll()
          .then(res => { if (res.success) setUsers(res.data?.length ?? 0); else setError(res.message); })
          .catch(() => setError("Failed to load users"));
      }, []);

      useEffect(() => {
        teamApi.getAllTeams()
          .then(res => {
            if (!res.success || !res.data) { setError(res.message); return; }
            setTeams(res.data.length);
          })
          .catch(() => setError("Failed to load teams"))
          .finally(() => setLoading(false));
      }, []);
      
      useEffect(() => {
        projectApi.getAllProjects()
        .then(res => {
          if (!res.success || !res.data) { setError(res.message); return; }
          setProjects(res.data.length);
        })
          .catch(() => setError("Failed to load projects"))
          .finally(() => setLoading(false));
      }, []);

      useEffect(() => {
          auditApi.getAuditLog()
              .then(res => {
                  if (!res.success || !res.data) { setError(res.message); return; }
                  setAuditLogs(res.data.items ?? []);
              })
              .catch((e) => {
                  console.log(e);
                  setError("Failed to load audit logs");
              })
              .finally(() => setLoading(false));
      }, []);

  return (
    <div>
      <PageHeader eyebrow="Admin" title="Dashboard" />
      {Loading && <div className="flex justify-center items-center"><Spinner size={24} /></div>}
      {error && <ErrorBox message={error} />}
      {!Loading && !error && auditLogs.length === 0 && <p className="text-sm text-white/25">No audit logs found.</p>}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard label="Total Users" value={users.toString()} />
        <StatCard label="Total Teams" value={teams.toString()} />
        <StatCard label="Total Projects" value={projects.toString()} />
      </div>
      
      {/* Health Status Card */}
      <div className="rounded-2xl border border-white/8 bg-white/2 mb-6 p-6">
        <p className="text-md text-white/25 font-mono uppercase tracking-widest mb-4">Health Status</p>
        <div className="grid grid-cols-3 gap-3">

          {/* Master */}
          <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-white/50 text-xs font-mono">MASTER</p>
              <span className="text-green-400/70 text-xs">● healthy</span>
            </div>
            <p className="text-white/25 text-xs font-mono">localhost:3306</p>
            <div className="flex gap-4 mt-3">
              <p className="text-white/20 text-xs font-mono">✓ 142</p>
              <p className="text-white/20 text-xs font-mono">✗ 0</p>
            </div>
          </div>

          {/* Slave 1 */}
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-white/50 text-xs font-mono">SLAVE 1</p>
              <span className="text-yellow-400/70 text-xs">◑ degraded</span>
            </div>
            <p className="text-white/25 text-xs font-mono">localhost:3307</p>
            <div className="flex gap-4 mt-3">
              <p className="text-white/20 text-xs font-mono">✓ 89</p>
              <p className="text-white/20 text-xs font-mono">✗ 3</p>
            </div>
          </div>

          {/* Slave 2 */}
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-white/50 text-xs font-mono">SLAVE 2</p>
              <span className="text-red-400/70 text-xs">✗ offline</span>
            </div>
            <p className="text-white/25 text-xs font-mono">localhost:3308</p>
            <div className="flex gap-4 mt-3">
              <p className="text-white/20 text-xs font-mono">✓ 0</p>
              <p className="text-white/20 text-xs font-mono">✗ 12</p>
            </div>
          </div>
        </div>
      </div>


      {/*Here will onlu be last 5-10 actions, with pagination to see more.*/}
      {/* Recent Activity */}
      {/* emerald-400/70 = CREATE akcije
          red-400/70 = DELETE akcije
          yellow-400/70 = UPDATE akcije
          sky-400/70 = ADD akcije 
      */}
      <div className="rounded-2xl border border-white/8 bg-white/2 p-6 hover:border-white/10 transition-colors">
                <p className="text-md text-white/25 font-mono uppercase tracking-widest mb-4" onClick={() => navigate('/admin/audit')}>Recent Activity</p>
                <div className="flex flex-col gap-2">

                    {auditLogs.slice(0, 5).map((log) => (
                        <div key={log.id} className="flex items-center gap-4 px-4 py-3 rounded-xl bg-white/2 border border-white/5 hover:border-white/10 transition-colors" >
                            <span className="text-white/20 text-xs font-mono w-45 shrink-0">
                            {new Date(log.createdAt).toLocaleString()}
                            </span>
                            <span className={`text-xs font-mono w-36 shrink-0 ${
                            log.action.includes("CREATE") ? "text-emerald-400/70" :
                            log.action.includes("DELETE") ? "text-red-400/70" :
                            log.action.includes("UPDATE") ? "text-yellow-400/70" :
                            log.action.includes("ADD")    ? "text-sky-400/70" :
                            "text-white/40"
                            }`}>
                            {log.action}
                            </span>
                            <span className="text-white/40 text-xs w-20 shrink-0">{log.entity}</span>
                            <span className="text-white/20 text-xs font-mono">#{log.entityId}</span>
                            <span className="text-white/25 text-xs ml-auto">{log.userId === 0 ? "System" : log.userId}</span>
                        </div>
                    ))}

                </div>  
            </div>
    </div>
  );
}
