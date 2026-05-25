import axios from "axios";
import type { ITeamApiService, ApiResponse } from "./ITeamAPIService";
import type { TeamDto } from "../../models/team/TeamType";
import type { UserDto } from "../../models/user/UserTypes";
import { readItem } from "../../helpers/local_storage";
import type { MemberDto } from "../../models/member/MemberType";

const BASE = import.meta.env.VITE_API_URL + "teams";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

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
    /*
    const teams: TeamDto[] = [
        { id: 1, name: "Reddish Team" },
        { id: 2, name: "Blue Team" },
        { id: 3, name: "Green Team" },
        { id: 4, name: "Purple Team" },
        { id: 5, name: "Yellow Team" }
    ];

    const response: ApiResponse<TeamDto[]> = {
        success: true,
        message: "Teams loaded successfully",
        data: teams
    };
        return response;
*/
      return axios.get<ApiResponse<TeamDto[]>>(BASE, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to load teams"));
      
  },
  async getUserTeams() {
    return axios.get<ApiResponse<TeamDto[]>>(`${BASE}`, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to get teams"));
  },
  async createTeam(name, desc, img) {
    let imageBase64: string | null = null;

    if (img) {
      imageBase64 = await fileToBase64(img);
    }

    return axios.post<ApiResponse<void>>(`${BASE}`,{name, description: desc, image: imageBase64 },{headers: authHeader()})
    .then(r => r.data).catch(e => err(e, "Failed to create team"));
  },
  async getTeamDetails(id) {
    return axios.get<ApiResponse<[TeamDto,UserDto[]]>>(`${BASE}/${id}`, { headers: authHeader() } )
      .then(r => r.data).catch(e => err(e, "Failed to get team detailsa"));
  },
  async updateTeam(idTeam, name, description, image) {
    return axios.put<ApiResponse<void>>(`${BASE}/${idTeam}`,{name, description, image},{ headers: authHeader() } )
      .then(r => r.data).catch(e => err(e, "Failed to update team"));
  },
  async deleteTeam(idTeam) {
    return axios.delete<ApiResponse<void>>(`${BASE}/${idTeam}`,{ headers: authHeader()} )
      .then(r => r.data).catch(e => err(e, "Failed to delete team"));
  },
  async addTeamMember(username, idTeam) {
    return axios.post<ApiResponse<MemberDto>>(`${BASE}/${idTeam}/members`, {username},{ headers: authHeader()} )
      .then(r => r.data).catch(e => err(e, "Failed to add team member"+`${BASE}/${idTeam}/members`));
  },
  async changeMemberRole(idUser, idTeam, role) {
    return axios.patch<ApiResponse<void>>(`${BASE}/${idTeam}/members/${idUser}/role`, {role: role},{ headers: authHeader()} )
      .then(r => r.data).catch(e => err(e, "Failed to change role of team member "+e));
  },
  async deleteMember(idUser, idTeam) {
    return axios.delete<ApiResponse<void>>(`${BASE}/${idTeam}/members/${idUser}`, { headers: authHeader()} )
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
  }
};
