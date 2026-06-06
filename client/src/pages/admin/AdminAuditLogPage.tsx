import { ErrorBox, PageHeader, Spinner } from "../../components/ui/UI";
import { useEffect, useState } from "react";
import type { AuditLogDto } from "../../models/audit/AuditLogType";
import { auditApi } from "../../api_services/audit/AuditApiService";

export default function AdminAuditLogPage() {
    const [auditLogs, setAuditLogs] = useState<AuditLogDto[]>([]);
    const [Loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        auditApi.getAuditLog()
            .then(res => {
                if (!res.success || !res.data) { setError(res.message); return; }
                setAuditLogs(res.data.items ?? []);
                console.log(res.data);
            })
            .catch((e) => {
                console.log(e);
                setError("Failed to load audit logs");
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <PageHeader eyebrow="Admin" title="Audit Log" />

            {Loading && <div className="flex justify-center items-center"><Spinner size={24} /></div>}
            {error && <ErrorBox message={error} />}
            {!Loading && !error && auditLogs.length === 0 && <p className="text-sm text-white/25">No audit logs found.</p>}
            
            {/* Recent Activity */}
            {/* emerald-400/70 = CREATE akcije
                red-400/70 = DELETE akcije
                yellow-400/70 = UPDATE akcije
                sky-400/70 = ADD akcije 
            */}
            <div className="rounded-2xl border border-white/8 bg-white/2 p-6 hover:border-white/10 transition-colors">
                <p className="text-md text-white/25 font-mono uppercase tracking-widest mb-4">Recent Activity</p>
                <div className="flex flex-col gap-2">

                    {auditLogs.map((log) => (
                        <div key={log.id} className="flex items-center gap-4 px-4 py-3 rounded-xl bg-white/2 border border-white/5 hover:border-white/10 transition-colors" >
                            <span className="text-white/20 text-xs font-mono w-45 shrink-0">
                            {new Date(log.createdAt).toDateString()}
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
                            <span className="text-white/20 text-xs font-mono ml-auto">#{log.entityId}</span>
                            <span className="text-white/25 text-xs w-10">{log.userId === 0 ? "System" : log.userId}</span>
                        </div>
                    ))}

                </div>  
            </div>
        </div>
    );
}