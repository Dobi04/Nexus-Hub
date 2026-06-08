import type { ProjectDto } from "../../models/project/ProjectType";
import type { TagDto } from "../../models/tags/TagType";
import type { TaskDto } from "../../models/tasks/TaskType";
import type { WatcherDto } from "../../models/watchers/WatcherType";
import type { ApiResponse } from "../../models/responses/ApiResponse";

export interface IProjectApiService {
  getAll(id: number): Promise<ApiResponse<ProjectDto[]>>;
  getAllProjects(): Promise<ApiResponse<ProjectDto[]>>;
  add(idTeam: number, project: ProjectDto): Promise<ApiResponse<ProjectDto>>;
  getProjectDetails(idTeam: number): Promise<ApiResponse<[ProjectDto, TaskDto[], TagDto[], WatcherDto[]]>>;   //ovo krsi solid ali mislim da je preveliko ispravka
  updateProject(project: ProjectDto): Promise<ApiResponse<void>>;
  deleteProject(id: number): Promise<ApiResponse<void>>;
}
