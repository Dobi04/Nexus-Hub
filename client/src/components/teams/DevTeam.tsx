import { PageHeader } from '../../components/ui/UI';
import { useState, useEffect } from "react";
import { IconPicker } from '../icon/IconPicker';
import type { TeamDto } from '../../models/team/TeamType';
import type { MemberDto } from '../../models/user/MemberType'; 
import { useAuth } from '../../hooks/auth/useAuthHook';
import { UpdateTeamModal } from './UpdateTeamModal';
import type { UserDto } from '../../models/user/UserTypes';
import { usersApi } from '../../api_services/users/UsersAPIService';
import { UserRole } from '../../../../server/src/Domain/enums/UserRole';

type DevTeamProps = {
  team: TeamDto;
  members: MemberDto[];
  onDeleteMember: (memberid: number, leave: boolean) => void;
  onTransferOwnership: (memberid: number) => void;
  onUpdate: (updated: TeamDto) => void;
};

export function DevTeam({ team, members, onDeleteMember, onTransferOwnership, onUpdate }: DevTeamProps) {
    const [showIconPicker, setShowIconPicker] = useState(false);
    const [icon, setIcon] = useState("☕︎");
    const { user } = useAuth();
    const [showTeamUpdate, setShowFormTeamUpdate] = useState(false);
    const teamOwner = members.some(m => m.userId === user?.id && m.role === "OWNER");
    const [userDetails, setUserDetails] = useState<UserDto[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const membersAll = members?? [];
        const results = await Promise.all(
          membersAll.map(async (member) => {
            try {
              const userRes = await usersApi.getById(member.userId);

              if (userRes.success && userRes.data) {
                return userRes.data;
              }
              return { id: member.userId,username: member.username,email: member.email,name: "",surname: "",role: UserRole.USER,image: "",isActive: 1,};
            } catch {
              return { id: member.userId,username: member.username,email: member.email,name: "",surname: "",role: UserRole.USER,image: "",isActive: 1,};
            }
          })
        );

        setUserDetails(results);
      } catch {
        // ignore
      }
    };

    fetchData();
  }, [members]);

    const handleTeamUpdateClose = async (update: TeamDto) => {
            if (update.id !== -1) {
                onUpdate(update);
            } 
        };  

  return (
    <div className="rounded-2xl border border-white/8 bg-white/2 p-6">
        <div onClick={()=>{setShowFormTeamUpdate(true)}}>
            <div className="flex items-center gap-3">
                <div onClick={(e) => { e.stopPropagation();
                                    setShowIconPicker(true);}} 
                                    className="w-13 h-13 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center">
                    <span className="text-white/60 text-3xl font-bold" style={ {color: "#8B8FE8"} }>{icon}</span>
                </div>
                {showIconPicker && (
                <IconPicker
                    current={icon}
                    onSelect={setIcon}
                    onClose={() => setShowIconPicker(false)}
                />
                )}
                    <PageHeader title={team?.name} eyebrow={`Team ID: ${team?.id}`}/>
            </div>

            <div>
                <p className="text-white/70 text-sm font-medium">Team Description:</p>
                <p className="text-white/30 text-xs">{team?.description}</p>
            </div>
        </div>
        
        {showTeamUpdate && (
            <UpdateTeamModal team = {team} onClose = {(update: TeamDto)=>{handleTeamUpdateClose(update); setShowFormTeamUpdate(false)}}/>
        )}

        <div className={'${members.length > 4 ? "h-48" : "h-auto"} mt-5 mb-2'} style={{overflowY: "auto"}} >
            { 
                <table className="w-full text-left">
                    <thead className="text-white/40 text-xs">
                        <tr>
                        <th className="py-2">User</th>
                        <th className="py-2">Email</th>
                        <th className="py-2">Role</th>
                        <th className="py-2">Joined</th>
                        <th className="py-2"></th>
                        </tr>
                    </thead>

                    <tbody>
                        {members.map((m,i) => (
                        <tr key={m.username} className="border-t border-white/5">
                            <td className="py-3 flex items-center">
                                <div className="w-9 h-9 rounded-full bg-white/8 border border-white/10 flex items-center justify-center">
                                    {userDetails?.[i]?.image ? (
                                        <img
                                            src={`data:image/png;base64,${userDetails[i].image}`}
                                            alt="avatar"
                                            className="w-full h-full object-cover rounded-full"
                                        />
                                        ) : (
                                        <span className="text-[10px] text-white/50">
                                            {m.username[0].toUpperCase()}
                                        </span>
                                    )}
                                </div>

                                <span className="text-white/25 text-sm font-mono ml-4">
                                    {m.username}
                                </span>
                            </td>

                            <td className="text-white/25 text-sm font-mono">
                                {m.email}
                            </td>

                            <td className="text-white/25 text-sm font-mono">
                                {m.role}
                            </td>

                            <td className="text-white/25 text-sm font-mono">
                                {new Date(m.joinedAt).toLocaleDateString()}
                            </td>

                            <td className="text-right justify-center">
                                { m.role!="OWNER" ?
                                    <div>
                                        { teamOwner?
                                            <button
                                                onClick={()=>onTransferOwnership(m.userId)}
                                                className="mr-2 ml-auto px-4 py-2 rounded-xl bg-[#47e762] hover:bg-[#00740f] text-black text-xs font-semibold transition-colors"
                                                style={{ color: "#251c2e" }}
                                            >
                                                Make Owner
                                            </button>
                                            :<></>
                                        }
                                        <button
                                            onClick={()=>onDeleteMember(m.userId, m.username == user!.username)}
                                            className="ml-auto px-4 py-2 rounded-xl bg-[#e74747] hover:bg-[#ff0000] text-black text-xs font-semibold transition-colors"
                                            style={{ color: "#251c2e" }}
                                        >
                                            { m.username != user!.username? "Delete Member": "Leave Team"}
                                        </button>
                                    </div>
                                    : <></>
                                }
                            </td>
                        </tr>
                        ))}
                    </tbody>
                </table>
            }
        </div>
        <div className="pt-3 border-t border-white/10">
            <span className="text-white/25 text-xs font-mono">Members: {members.length}</span>
        </div>

    </div>
  );
}
