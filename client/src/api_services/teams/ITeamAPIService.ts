import type { TeamDto } from "../../models/team/TeamType";
import type { UserDto } from "../../models/user/UserTypes";
import type { ApiResponse } from "../../models/responses/ApiResponse";

export interface ITeamApiService {
  getAll(): Promise<ApiResponse<TeamDto[]>>;
  getAllTeams(): Promise<ApiResponse<TeamDto[]>>;
  getUserTeams(): Promise<ApiResponse<TeamDto[]>>;
  createTeam(name: string,desc: string, img: File | null): Promise<ApiResponse<void>>;
  getTeamDetails(id: number): Promise<ApiResponse<[TeamDto,UserDto[]]>>;
  updateTeam(team: TeamDto): Promise<ApiResponse<void>>;
  deleteTeam(idTeam: number): Promise<ApiResponse<void>>;
  getFullTeamDetails(): Promise<ApiResponse<[TeamDto,UserDto[]][]>>;
}
