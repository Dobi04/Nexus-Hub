import { PageHeader, StatCard } from "../../components/ui/UI";

// TODO: Replace with your domain-specific admin dashboard content
export default function AdminDashboard() {
  return (
    <div>
      <PageHeader eyebrow="Admin" title="Dashboard" />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard label="Total Users" value="1,234" />
        <StatCard label="Total Teams" value="56" />
        <StatCard label="Total Projects" value="78" />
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

      {/* Recent Activity */}
      {/* emerald-400/70 = CREATE akcije
          red-400/70 = DELETE akcije
          yellow-400/70 = UPDATE akcije
          sky-400/70 = ADD akcije 
      */}
      <div className="rounded-2xl border border-white/8 bg-white/2 p-6">
        <p className="text-md text-white/25 font-mono uppercase tracking-widest mb-4">Recent Activity</p>
         <div className="flex flex-col gap-2">

          <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-white/2 border border-white/5">
            <span className="text-white/20 text-xs font-mono w-32 shrink-0">2024-05-21 10:30</span>
            <span className="text-emerald-400/70 text-xs font-mono w-28 shrink-0">CREATE_TEAM</span>
            <span className="text-white/40 text-xs w-20 shrink-0">teams</span>
            <span className="text-white/20 text-xs font-mono">#5</span>
            <span className="text-white/25 text-xs ml-auto">aleksa</span>
          </div>

          <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-white/2 border border-white/5">
            <span className="text-white/20 text-xs font-mono w-32 shrink-0">2024-05-21 11:00</span>
            <span className="text-red-400/70 text-xs font-mono w-28 shrink-0">DELETE_MEMBER</span>
            <span className="text-white/40 text-xs w-20 shrink-0">teams</span>
            <span className="text-white/20 text-xs font-mono">#5</span>
            <span className="text-white/25 text-xs ml-auto">jovana</span>
          </div>

          <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-white/2 border border-white/5">
            <span className="text-white/20 text-xs font-mono w-32 shrink-0">2024-05-21 12:15</span>
            <span className="text-yellow-400/70 text-xs font-mono w-28 shrink-0">UPDATE_STATUS</span>
            <span className="text-white/40 text-xs w-20 shrink-0">tasks</span>
            <span className="text-white/20 text-xs font-mono">#12</span>
            <span className="text-white/25 text-xs ml-auto">marko</span>
          </div>

          <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-white/2 border border-white/5">
            <span className="text-white/20 text-xs font-mono w-32 shrink-0">2024-05-21 13:00</span>
            <span className="text-sky-400/70 text-xs font-mono w-28 shrink-0">ADD_MEMBER</span>
            <span className="text-white/40 text-xs w-20 shrink-0">teams</span>
            <span className="text-white/20 text-xs font-mono">#5</span>
            <span className="text-white/25 text-xs ml-auto">aleksa</span>
          </div>

        </div>  
      </div>
    </div>
  );
}
