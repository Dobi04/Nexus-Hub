export function EmptyTeamCard({ onClick }: {onClick: () => void}) {
  return (
    <div onClick={onClick} className="flex flex-col items-center justify-center h-full rounded-2xl border border-dashed border-white/10 bg-white/2 hover:border-white/20 hover:bg-white/3 transition-all duration-300 group">
      <div className="w-12 h-12 rounded-xl bg-[#1A1D3D] border border-[#8B8FE8]/40 flex items-center justify-center group-hover:bg-[#8B8FE8]/60 transition-all duration-300">
        <span className="text-[#8B8FE8] text-3xl font-bold">+</span>
      </div>
      <span className="text-white/20 text-xs mt-3">Create a team</span>
    </div>
  );
}
