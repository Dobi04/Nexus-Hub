import { CreateProjectDto } from "../../DTOs/projects/CreateProjectDto";
import { ProjectDto } from "../../DTOs/projects/ProjectDto";
import { ProjectWatcherDto } from "../../DTOs/projects/ProjectWatchersDto";
import { TagDto } from "../../DTOs/tags/TagDto";
import { TaskDto } from "../../DTOs/tasks/TaskDto";
import { Result } from "../../types/Result";


export interface IProjectService {
  getById(id: number): Promise<Result<[ProjectDto, TaskDto[], TagDto[], ProjectWatcherDto[]]>>;
  getByTeamId(teamId: number): Promise<Result<ProjectDto[]>>;
  getAllProjects(): Promise<Result<ProjectDto[]>>;
  createProject(dto: CreateProjectDto, userId: number): Promise<Result<ProjectDto>>;
  update(id: number, fields: Partial<ProjectDto>, userId: number): Promise<Result<boolean>>;
  delete(id: number, userId: number): Promise<Result<boolean>>;
}
