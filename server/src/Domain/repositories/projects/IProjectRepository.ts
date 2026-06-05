import { Project } from "../../models/Project";
import { Result } from "../../types/Result";

export interface IProjectRepository {
  findByTeamId(teamId: number): Promise<Result<Project[]>>;
  findById(id: number): Promise<Result<Project>>;
  findAllProjects(): Promise<Result<Project[]>>;
  create(project: Project): Promise<Result<Project>>;
  update(id: number, fields: Partial<Project>): Promise<Result<boolean>>;
  delete(id: number): Promise<Result<boolean>>;
}
