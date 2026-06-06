import { useState } from "react";
import type { TeamDto } from "../../models/team/TeamType";
import type { MemberDto } from "../../models/user/MemberType"; 
import { teamMemberApi } from "../../api_services/teams/team_members/TeamMemberAPIService";

type AddMemberProps ={
    onClose: (member: MemberDto | undefined) => void;
    team: TeamDto;
}

export function AddMemberModal({ onClose, team }: AddMemberProps) {
  const [ UserName, setUserName ] = useState("");
  const [ endError, setError ] = useState("");

  const handleCreateTeam = async () => {
    if (!UserName.trim()) {
      setError("User name cannot be empty.");
      return;
    }
    setError("");
    teamMemberApi.addTeamMember(UserName,team!.id).then(res =>{
        if(!res.success){
            setError(res.message);
            return;
        }
        const member: MemberDto = res.data!;
        console.log("que pasa es username stupido puta "+member.username+" es typo "+typeof(res.data));
        onClose(member);
    }).catch((e)=> setError("Failed to add member! "+e));
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => onClose(undefined)}>
      <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        
        <h2 className="text-white font-semibold text-base mb-6">Add Member</h2>

        <div className="flex flex-col gap-4">
          {endError && (
          <div className="mb-5 bg-red-500/10 border border-red-500/20 text-red-300 text-sm px-4 py-3 rounded-xl">
            {endError}
          </div>
      )}

          <div>
            <label className="block text-xs text-white/40 mb-2 font-medium">User Name</label>
            <input
              value={UserName}
              onChange={e => setUserName(e.target.value)}
              type="text"
              className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors"
              placeholder="Enter user name"
            />
          </div>
          
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={()=> onClose(undefined) } className="flex-1 py-3 rounded-xl border border-white/10 text-white/40 text-sm hover:border-white/20 hover:text-white/60 transition-colors">
            Cancel
          </button>
          <button onClick={ handleCreateTeam } className="flex-1 py-3 bg-[#8B8FE8] hover:bg-[#7a7bd6] rounded-xl text-black text-sm font-semibold transition-colors">
            Add Member
          </button>
        </div>
        
      </div>
    </div>
  );
}