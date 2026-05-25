import { useState } from "react";
import { teamApi, fileToBase64 } from "../../api_services/teams/TeamApiService";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { MAX_SIZE_BYTES, MAX_SIZE_MB } from "../../models/constants/FileSize";
import type { CreateTeamProps } from "../../models/team/CreateTeamProps";
import { TeamDto } from '../../../../server/src/Domain/DTOs/teams/TeamDto';

export function CreateTeamModal({ onClose }: CreateTeamProps) {
  const [ teamName, setTeamName ] = useState("");
  const [ teamDescription, setTeamDescription ] = useState("");
  const [ endError, setError ] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const { user } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleCreateTeam = async () => {
    if (!teamName.trim()) {
      setError("Team name cannot be empty.");
      return;
    }
    if ( teamDescription!.length >= 240) {
      setError("Team Description too large! Max allowed size is: "+240);
      return;
    }
    if (image != null && image!.size >= MAX_SIZE_BYTES) {
      setError("Image too large! Max allowed size is: "+MAX_SIZE_MB+"MB");
      return;
    }
    setError("");
    const res = await teamApi.createTeam(teamName, teamDescription, image);
    if (!res.success) { setError(res.message ?? "Invalid credentials"); return; }
    const team: TeamDto = res.data!;
    team.image =  (await fileToBase64(image!)).substring(23);
    onClose(true, [team, [{id: user!.id, username: user!.username, email: "", isActive: 1, role: user!.role, userId: user!.id, teamId: 0, joinedAt: new Date(0)}],]);
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => onClose(false,[ { id: 0, name: "", description: "", image: null}, [],])}>
      <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        
        <h2 className="text-white font-semibold text-base mb-6">Create a team</h2>

        <div className="flex flex-col gap-4">
          {endError && (
          <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
            {endError}
          </div>
      )}

          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">Team name</label>
            <input
              value={teamName}
              onChange={e => setTeamName(e.target.value)}
              type="text"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
              placeholder="My awesome team"
            />
          </div>

          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">Team Description</label>
            <input
              value={teamDescription}
              onChange={e => setTeamDescription(e.target.value)}
              type="text"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
              placeholder="My awesome team"
            />
          </div>

          <div>          
            <label className="block text-xs text-white/40 mb-2 font-medium">Choose image file</label>  
            <input
              type="file"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
              accept="image/*"
              onChange={handleChange}
            />
          </div>
          
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={() => onClose(false, [ { id: 0, name: "", description: "", image: null}, [],])} className="flex-1 py-3 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
            Cancel
          </button>
          <button onClick={ handleCreateTeam } className="flex-1 py-3 bg-[#8B8FE8] hover:bg-[#7a7bd6] rounded-xl text-black text-sm font-semibold transition-colors">
            Create
          </button>
        </div>
        
      </div>
    </div>
  );
}