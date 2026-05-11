import type { TeamDto } from '../../models/team/TeamType';
import type { UserDto } from '../../models/user/UserTypes';
import { useMemo} from "react";

export function TeamCard({ team, onClick, taskNum }: { team: [TeamDto,UserDto[]]; taskNum: number;onClick: () => void }) {

  const imageUrl = useMemo(() => {
    if (!team[0].image) return null;

    console.log(team[0].image);
    console.log(team[0].image.type);
    console.log(team[0].image.size);

    const blob = new Blob([team[0].image], { type: "image/jpeg" });
    return URL.createObjectURL(blob);
  }, [team]);

  return (
    <div onClick={onClick} className="flex flex-col rounded-2xl border border-white/8 bg-white/2 hover:border-white/14 transition-all duration-300 p-6 gap-4 cursor-pointer">
      
      {/* Icon and Name */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center">
          <span className="text-white/60 text-xl font-bold" style={ {color: "#8B8FE8"} }>{team[0].name[0].toUpperCase()}</span>
        </div>
        <h2 className="text-white font-semibold text-md" style={ {color: "#8B8FE8"} }>{team[0].description}</h2>
      </div>

      {/* IMAGE PREVIEW */}
      <div className="flex items-center">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="team"
            className="w-12 h-12 rounded-lg object-cover border border-white/10"
          />
        ) : (
          <div className="w-12 h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
            <span className="text-white/20 text-xs">No image</span>
          </div>
        )}
      </div>
      
      {/* Team members */}
      <div className="flex items-center">
        {
        team[1].slice(0, 4).map((m, i) => (
          <div key={m.id}
            style={{ marginLeft: i === 0 ? 0 : "5px", zIndex: 4 - i }}
            className="relative w-7 h-7 rounded-full bg-white/8 border border-white/10 flex items-center justify-center"
          >
            <span className="text-[10px] text-white/50">{m.id/*username[0].toUpperCase()*/}</span>
          </div>
        ))}
      </div>
      {/* Tasks 
      <div className="flex flex-col gap-1.5 flex-1">
        {team.tasks.slice(0, taskNum).map(task => (
          <p key={task.id} className="text-white/30 text-xs">— {task.name}</p>
        ))}
      </div>
      */}
      {/* Members count */}
      <div className="pt-3 border-t border-white/5">
        <span className="text-white/25 text-xs font-mono">Members: {team[1].length}</span>
      </div>

    </div>
  );
}