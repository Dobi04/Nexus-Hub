import type { ProjectDto } from "../../../models/project/ProjectType";
import type { TeamDto } from "../../../models/team/TeamType";
import type { WatcherDto } from "../../../models/watchers/WatcherType";
import type { ApiResponse } from "../../../models/responses/ApiResponse";

export interface IProjectWatcherApiService {
  addWatcher(id: number, username: string): Promise<ApiResponse<WatcherDto>>;
  deleteWatcher(id: number, username: string): Promise<ApiResponse<void>>;
  getAllWatcherProject(id: number, teams: TeamDto[]): Promise<ApiResponse<ProjectDto[]>>;     //Nisam siguran da li ovo krsi solid
}
