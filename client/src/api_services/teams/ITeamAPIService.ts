import type { TeamDto } from "../../models/team/TeamType";
import type { UserDto } from "../../models/user/UserTypes";
import { MemberRole } from "../../models/member/MemberRole";
import type { MemberDto } from "../../models/user/MemberType"; 

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface ITeamApiService {
  getAll(): Promise<ApiResponse<TeamDto[]>>;
  getAllTeams(): Promise<ApiResponse<TeamDto[]>>;
  getUserTeams(): Promise<ApiResponse<TeamDto[]>>;
  createTeam(name: string,desc: string, img: File | null): Promise<ApiResponse<void>>;
  getTeamDetails(id: number): Promise<ApiResponse<[TeamDto,UserDto[]]>>;
  updateTeam(idTeam: number, name: string, description: string, image: string): Promise<ApiResponse<void>>;
  deleteTeam(idTeam: number): Promise<ApiResponse<void>>;
  addTeamMember(username: string, idTeam: number): Promise<ApiResponse<MemberDto>>;
  changeMemberRole(idUser: number, idTeam: number, role: MemberRole): Promise<ApiResponse<void>>;
  deleteMember(idUser: number, idTeam: number): Promise<ApiResponse<void>>;
  getFullTeamDetails(): Promise<ApiResponse<[TeamDto,UserDto[]][]>>;
}
