import { api, err } from "../../api_client/apiClientWrap";
import type { ITeamApiService } from "./ITeamAPIService";
import type { TeamDto } from "../../models/team/TeamType";
import type { UserDto } from "../../models/user/UserTypes";
import type { MemberDto } from "../../models/user/MemberType";
import type { ApiResponse } from "../../models/responses/ApiResponse";

const BASE = import.meta.env.VITE_API_URL + "teams";

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    
    reader.readAsDataURL(file);
  });
}

export const teamApi: ITeamApiService = {
  async getAll() {
      return api.get<ApiResponse<TeamDto[]>>(BASE)
      .then(r => r.data).catch(e => err(e, "Failed to load teams"));
      
  },
  async getAllTeams() {
    return api.get<ApiResponse<TeamDto[]>>(`${BASE}/all`)
      .then(r => r.data).catch(e => err(e, "Failed to load teams"));
  },
  async getUserTeams() {
    return api.get<ApiResponse<TeamDto[]>>(`${BASE}`)
      .then(r => r.data).catch(e => err(e, "Failed to get teams"));
  },
  async createTeam(name, desc, img) {
    let imageBase64: string= "";

    if (img) {
      imageBase64 = await fileToBase64(img);
    }

    return api.post<ApiResponse<void>>(`${BASE}`,{name, description: desc, image: imageBase64 })
    .then(r => r.data).catch(e => err(e, "Failed to create team"));
  },
  async getTeamDetails(id) {
    return api.get<ApiResponse<[TeamDto,UserDto[]]>>(`${BASE}/${id}` )
      .then(r => r.data).catch(e => err(e, "Failed to get team detailsa"));
  },
  async updateTeam(team) {
    return api.put<ApiResponse<void>>(`${BASE}/${team.id}`,{name: team.name, description: team.description, image: team.image} )
      .then(r => r.data).catch(e => err(e, "Failed to update team"));
  },
  async deleteTeam(idTeam) {
    return api.delete<ApiResponse<void>>(`${BASE}/${idTeam}` )
      .then(r => r.data).catch(e => err(e, "Failed to delete team"));
  },
  async addTeamMember(username, idTeam) {
    return api.post<ApiResponse<MemberDto>>(`${BASE}/${idTeam}/members`, {username})
      .then(r => r.data).catch(e => err(e, "Failed to add team member"+`${BASE}/${idTeam}/members`));
  },
  async changeMemberRole(idUser, idTeam, role) {
    return api.patch<ApiResponse<void>>(`${BASE}/${idTeam}/members/${idUser}/role`, {role: role})
      .then(r => r.data).catch(e => err(e, "Failed to change role of team member "+e));
  },
  async deleteMember(idUser, idTeam) {
    return api.delete<ApiResponse<void>>(`${BASE}/${idTeam}/members/${idUser}`)
      .then(r => r.data).catch(e => err(e, "Failed to remove team member"));
  },
  async getFullTeamDetails(): Promise<ApiResponse<[TeamDto, UserDto[]][]>> {
    try {
      const res = await teamApi.getUserTeams();

      if (!res.success || !res.data) {
        return err(false, "Failed to load teams");
      }

      const details: [TeamDto, UserDto[]][] = await Promise.all(
        res.data.map(async (team) => {
          const detailRes = await teamApi.getTeamDetails(team.id);

          if (detailRes.success && detailRes.data) {
            return detailRes.data;
          }

          return [team, []] as [TeamDto, UserDto[]];
        })
      );

      return {
        success: true,
        message: "Teams loaded successfully",
        data: details,
      };
    } catch (e) {
      return err(e,"Failed to load teams and their members ");
    }
  },
};
