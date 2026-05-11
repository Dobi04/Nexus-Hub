import { PaginatedListDto } from "../../DTOs/nexus/PaginatedListDto";
import { CreateProjectDto } from "../../DTOs/projects/CreateProjectDto";
import { ProjectDto } from "../../DTOs/projects/ProjectDto";


export interface IProjectService {
  getByTeamId(teamId: number): Promise<ProjectDto[]>;
  createProject(dto: CreateProjectDto): Promise<ProjectDto>;
  update(id: number, fields: Partial<ProjectDto>, userId: number): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}
