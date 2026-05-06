import type { TeamDto } from "../../models/team/TeamType";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface ITeamApiService {
  getAll(): Promise<ApiResponse<TeamDto[]>>;
  getById(id: number): Promise<ApiResponse<TeamDto>>;
  createTeam(name: string): Promise<ApiResponse<void>>;
}
