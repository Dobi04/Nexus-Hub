import type { TeamDto } from '../../models/team/TeamType';
import type { UserDto } from '../../models/user/UserTypes';
import { useEffect } from "react";

export function TeamCard({ team, onClick, taskNum, imgStretch }: { team: [TeamDto,UserDto[]]; taskNum: number;onClick: () => void, imgStretch: boolean }) {

  const imageUrl = team[0].image? `data:image/png;base64,${team[0].image}`: "";


  useEffect(() => { 
    
  }, [team]);

  return (
    <div onClick={onClick} className="flex flex-col rounded-2xl border border-white/8 bg-white/2 hover:border-white/14 transition-all duration-300 p-6 gap-4 cursor-pointer">
      
      <div className="flex items-center justify-between w-full">
        {/* ikona i imena timova */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center">
            <span
              className="text-white/60 text-xl font-bold"
              style={{ color: "#8B8FE8" }}
            >
              {team[0].name[0].toUpperCase()}
            </span>
          </div>

          <h2
            className="text-white font-semibold text-md"
            style={{ color: "#8B8FE8" }}
          >
            {team[0].name}
          </h2>
        </div>

        {/* prikaz slika u redu */}
        {!imgStretch && (
          <div className="flex items-center w-xl justify-end">
            {(imageUrl.trim().length>0) ? (
              <img
                src={imageUrl}
                alt="team"
                className="w-full h-12 rounded-lg object-cover border border-white/10"
              />
            ) : (
              <div className="w-full h-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                <span className="text-white/20 text-xs">No image</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* prikaz slika red ispod, zavisi od imgStretch  */}
      {imgStretch && (
        <div className="mt-2 w-full">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="team"
              className="w-full h-12 rounded-lg object-cover border border-white/10"
            />
          ) : (
            <div className="w-full h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
              <span className="text-white/20 text-xs">No image</span>
            </div>
          )}
        </div>
    )}
      
      {/* Team members */}
      <div className="flex items-center">
        {
        team[1].slice(0, 4).map((m, i) => (
          <div key={m.username}
            style={{ marginLeft: i === 0 ? 0 : "5px", zIndex: 4 - i }}
            className="relative w-7 h-7 rounded-full bg-white/8 border border-white/10 flex items-center justify-center"
          >
            <span className="text-[10px] text-white/50">{m.username[0].toUpperCase()}</span>
          </div>
        ))}
      </div>

      <div>
        <p className="text-white/50 text-xs leading-relaxed line-clamp-2 min-h-2.5">
          {team[0].description ? (
            <>
              <span className="text-white/80 font-medium">Team description: </span>
              {team[0].description}
            </>
          ) : (
            <span className="text-white/20">No description</span>
          )}
        </p>
      </div>

      {/* Tasks */}
      <div className="flex flex-col gap-1.5 flex-1">
      {/*
        {team.tasks.slice(0, taskNum).map(task => (
          <p key={task.id} className="text-white/30 text-xs">— {task.name}</p>
        ))}
      */}
      </div>
      {/* Members count */}
      <div className="pt-3 border-t border-white/5">
        <span className="text-white/25 text-xs font-mono">Members: {team[1].length}</span>
      </div>

    </div>
  );
}