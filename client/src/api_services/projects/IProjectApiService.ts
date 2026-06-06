import type { ProjectDto } from "../../models/project/ProjectType";
import type { TagDto } from "../../models/tags/TagType";
import type { TaskDto } from "../../models/tasks/TaskType";
import type { TeamDto } from "../../models/team/TeamType";
import type { WatcherDto } from "../../models/watchers/WatcherType";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface IProjectApiService {
  getAll(id: number): Promise<ApiResponse<ProjectDto[]>>;
  getAllProjects(): Promise<ApiResponse<ProjectDto[]>>;
  add(idTeam: number, project: ProjectDto): Promise<ApiResponse<ProjectDto>>;
  getProjectDetails(idTeam: number): Promise<ApiResponse<[ProjectDto, TaskDto[], TagDto[], WatcherDto[]]>>;
  updateProject(project: ProjectDto): Promise<ApiResponse<void>>;
  deleteProject(id: number): Promise<ApiResponse<void>>;
  addProjectTag(id: number, name: string): Promise<ApiResponse<TagDto>>;
  deleteTag(idProj: number, idTag: number): Promise<ApiResponse<void>>;
  addWatcher(id: number, username: string): Promise<ApiResponse<WatcherDto>>;
  deleteWatcher(id: number, username: string): Promise<ApiResponse<void>>;
  getAllWatcherProject(id: number, teams: TeamDto[]): Promise<ApiResponse<ProjectDto[]>>;
}
