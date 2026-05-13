import { Project } from "../../models/Project";

export interface IProjectRepository {
  findByTeamId(teamId: number): Promise<Project[]>;
  findById(id: number): Promise<Project>;
  create(project: Project): Promise<Project>;
  update(id: number, fields: Partial<Project>): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}
