import { CreateProjectDto } from "../../DTOs/projects/CreateProjectDto";
import { ProjectDto } from "../../DTOs/projects/ProjectDto";
import { ProjectWatcherDto } from "../../DTOs/projects/ProjectWatchersDto";
import { TagDto } from "../../DTOs/tags/TagDto";
import { TaskDto } from "../../DTOs/tasks/TaskDto";


export interface IProjectService {
  getById(id: number): Promise<[ProjectDto, TaskDto[], TagDto[], ProjectWatcherDto[]]>;
  getByTeamId(teamId: number): Promise<ProjectDto[]>;
  createProject(dto: CreateProjectDto): Promise<ProjectDto>;
  update(id: number, fields: Partial<ProjectDto>, userId: number): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}
