import { CreateProjectDto } from "../../DTOs/projects/CreateProjectDto";
import { ProjectDto } from "../../DTOs/projects/ProjectDto";
import { ProjectWatcherDto } from "../../DTOs/projects/ProjectWatchersDto";
import { TagDto } from "../../DTOs/tags/TagDto";
import { TaskDto } from "../../DTOs/tasks/TaskDto";
import { Result } from "../../types/Result";


export interface IProjectService {
  getById(id: number): Promise<[ProjectDto, TaskDto[], TagDto[], ProjectWatcherDto[]]>;
  getByTeamId(teamId: number): Promise<ProjectDto[]>;
  createProject(dto: CreateProjectDto): Promise<Result<ProjectDto, "FAILOVER" | "DB_ERROR">>;
  update(id: number, fields: Partial<ProjectDto>, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOTHING_CHANGED" | "FORBIDDEN" | "NOT_FOUND">>;
  delete(id: number, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOTHING_CHANGED" | "FORBIDDEN" | "NOT_FOUND">>;
}
