import { CreateProjectDto } from "../../DTOs/projects/CreateProjectDto";
import { ProjectDto } from "../../DTOs/projects/ProjectDto";
import { ProjectWatcherDto } from "../../DTOs/projects/ProjectWatchersDto";
import { TagDto } from "../../DTOs/tags/TagDto";
import { TaskDto } from "../../DTOs/tasks/TaskDto";
import { Result } from "../../types/Result";


export interface IProjectService {
  getAllProjects(): Promise<Result<ProjectDto[] | "DB_ERROR">>;
  getById(id: number): Promise<Result<[ProjectDto, TaskDto[], TagDto[], ProjectWatcherDto[]], "DB_ERROR" | "NOT_FOUND">>;
  getByTeamId(teamId: number): Promise<Result<ProjectDto[] | "DB_ERROR">>;
  createProject(dto: CreateProjectDto): Promise<Result<ProjectDto, "FAILOVER" | "DB_ERROR">>;
  update(id: number, fields: Partial<ProjectDto>, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOTHING_CHANGED" | "FORBIDDEN" | "NOT_FOUND">>;
  delete(id: number, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOTHING_CHANGED" | "FORBIDDEN" | "NOT_FOUND">>;
}
