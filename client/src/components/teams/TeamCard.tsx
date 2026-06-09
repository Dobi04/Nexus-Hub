import type { TeamDto } from '../../models/team/TeamType';
import type { MemberDto } from '../../models/user/MemberType';
import type { ProjectDto } from '../../models/project/ProjectType';
import { useEffect, useState } from "react";
import { projectApi } from '../../api_services/projects/ProjectApiService';
import type { UserDto } from '../../models/user/UserTypes';
import { usersApi } from '../../api_services/users/UsersAPIService';
import { UserRole } from '../../../../server/src/Domain/enums/UserRole';


export function TeamCard({ team, onClick, imgStretch }: { team: [TeamDto,MemberDto[]]; onClick: () => void, imgStretch: boolean }) {

  const imageUrl = team[0].image? `data:image/png;base64,${team[0].image}`: "";
  const teamId = team[0].id;
  const [projects, setProjects] = useState<ProjectDto[]>([]);
  const [userDetails, setUserDetails] = useState<UserDto[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await projectApi.getAll(teamId);
        if (res.success && res.data) {
          setProjects(res.data.slice(0, 5));
        }
        const members = team?.[1] ?? [];
        const results = await Promise.all(
          members.map(async (member) => {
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
  }, [teamId, team]);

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
              <div className="w-full h-12 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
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
              className="w-full h-24 rounded-lg object-cover border border-white/10"
            />
          ) : (
            <div className="w-full h-24 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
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
            className="relative w-12 h-12 rounded-full bg-white/8 border border-white/10 flex items-center justify-center"
          >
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
        ))}
      </div>

      {/* Team destription */}
      <div>
        <p className="text-white/50 text-xs leading-relaxed line-clamp-2 min-h-2.5">
          {team[0].description ? (
            <>
              <span className="text-white/30 text-[11px] font-mono uppercase tracking-wider">TEAM DESCRIPTION: </span>
              {team[0].description}
            </>
          ) : (
            <span className="text-white/20">No description</span>
          )}
        </p>
      </div>

      {/* Team Projects */}
      <div className="flex flex-col gap-1 h-22.5 overflow-hidden">
        <span className="text-white/30 text-[11px] font-mono uppercase tracking-wider">Projects</span>
        {projects.length > 0 ? (
          projects.map((project) => (
            <p key={project.id} className="text-white/40 text-xs font-mono truncate">
              - {project.name}
            </p>
          ))
        ) : (
          <span className="text-white/20 text-xs">No projects</span>
        )}
      </div>

      {/* Members count */}
      <div className="mt-auto pt-3 border-t border-white/5">
        <span className="text-white/25 text-xs font-mono">Members: {team[1].length}</span>
      </div>

    </div>
  );
}