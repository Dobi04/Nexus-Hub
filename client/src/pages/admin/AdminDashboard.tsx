import { useEffect, useState } from "react";
import { auditApi } from "../../api_services/audit/AuditApiService";
import { ErrorBox, PageHeader, Spinner, StatCard } from "../../components/ui/UI";
import { useNavigate } from "react-router-dom";
import type { AuditLogDto } from "../../models/audit/AuditLogType";
import { usersApi } from "../../api_services/users/UsersAPIService";
import { teamApi } from "../../api_services/teams/TeamApiService";
import { projectApi } from "../../api_services/projects/ProjectApiService";
import { HealthStatusDto } from "../../../../server/src/Domain/DTOs/health/HealthStatusDto";
import { healthApi } from "../../api_services/health/HealthApiService";
import { failoverApi } from "../../api_services/health/failover/FailoverApiService";
import { NodeStatus } from "../../../../server/src/Domain/enums/NodeStatus";

// TODO: Replace with your domain-specific admin dashboard content
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<number>(0);
  const [teams, setTeams] = useState<number>(0);
  const [projects, setProjects] = useState<number>(0);
  const [health, setHealth] = useState<HealthStatusDto>();
  const [auditLogs, setAuditLogs] = useState<AuditLogDto[]>([]);
  
  const [Loading, setLoading] = useState(true);
  const [error, setError] = useState("");

      useEffect(() => {
        usersApi.getAll()
          .then(res => { if (res.success) setUsers(res.data?.length ?? 0); else setError(res.message); })
          .catch(() => setError("Failed to load users"))
          .finally(() => setLoading(false));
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
        healthApi.getHealth()
        .then(res => {
          if (!res.success || !res.data) { setError(res.message); return; }
          setHealth(res.data)
        })
          .catch(() => setError("Failed to load health"))
          .finally(() => setLoading(false));
      }, []);

      useEffect(() => {
          auditApi.getAuditLog()
              .then(res => {
                  if (!res.success || !res.data) { setError(res.message); return; }
                  setAuditLogs(res.data.items ?? []);
              })
              .catch(() => {
                  setError("Failed to load audit logs");
              })
              .finally(() => setLoading(false));
      }, []);

      const handleFailover = async(slaveIndex: number) => {
        const res = await failoverApi.failover(slaveIndex);
        if(res.success){
          healthApi.getHealth()
            .then(r => {
            if (!r.success || !r.data) { setError(r.message); return; }
            setHealth(r.data)});
        }
      }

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

          {health?.nodes.map((node, i) => {
            const isHealthy  = node.status === NodeStatus.HEALTHY;
            const isDegraded = node.status === NodeStatus.DEGRADED;

            const borderColor = isHealthy ? "border-green-500/20"  : isDegraded ? "border-yellow-500/20"  : "border-red-500/20";
            const bgColor     = isHealthy ? "bg-green-500/5"        : isDegraded ? "bg-yellow-500/5"        : "bg-red-500/5";
            const dotColor    = isHealthy ? "text-green-400/70"     : isDegraded ? "text-yellow-400/70"     : "text-red-400/70";
            const dotLabel    = isHealthy ? "● healthy"             : isDegraded ? "◑ degraded"             : "✗ offline";

            return (
                <div key={i} className={`rounded-xl border ${borderColor} ${bgColor} p-4`}>
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-white/50 text-xs font-mono">{node.name.toUpperCase()}</p>
                        <span className={`${dotColor} text-xs`}>{dotLabel}</span>
                    </div>
                    <p className="text-white/25 text-xs font-mono">{node.host}:{node.port}</p>
                    <div className="flex gap-4 mt-3">
                        <p className="text-white/20 text-xs font-mono">✓ {node.successfulWrites}</p>
                        <p className="text-white/20 text-xs font-mono">✗ {node.failedWrites}</p>
                    </div>
                    {i > 0 && node.status === NodeStatus.HEALTHY && (
                        <button
                            onClick={() => handleFailover(i - 1)}
                            className="mt-3 w-full py-1.5 rounded-lg border border-yellow-500/20 text-yellow-400/70 text-xs hover:bg-yellow-500/10 transition-colors"
                        >
                            Promote to master
                        </button>
                    )}
                </div>
            );
        })}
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
