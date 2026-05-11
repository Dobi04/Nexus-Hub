import { PaginatedListDto } from "../../DTOs/nexus/PaginatedListDto";
import { CreateProjectDto } from "../../DTOs/projects/CreateProjectDto";
import { ProjectDto } from "../../DTOs/projects/ProjectDto";


export interface IProjectService {
  getByTeamId(teamId: number): Promise<ProjectDto[]>;
  //getById(id: number): Promise<ProjectDto | null>;
  createProject(dto: CreateProjectDto): Promise<ProjectDto>;
  update(id: number, fields: Partial<ProjectDto>): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}
