type CreateTeamProps ={
    onClose: () => void;
}

export function CreateTeamModal({ onClose }: CreateTeamProps) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        
        <h2 className="text-white font-semibold text-base mb-6">Create a team</h2>

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">Team name</label>
            <input
              type="text"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
              placeholder="My awesome team"
            />
          </div>

          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">Description</label>
            <textarea
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors resize-none"
              placeholder="What does this team do?"
              rows={3}
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
            Cancel
          </button>
          <button className="flex-1 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-white/90 transition-colors">
            Create
          </button>
        </div>
        
      </div>
    </div>
  );
}