import { Project } from "../../models/Project";
import { Result } from "../../types/Result";

export interface IProjectRepository {
  findByTeamId(teamId: number): Promise<Project[]>;
  findById(id: number): Promise<Project>;
  create(project: Project): Promise<Result<Project, "FAILOVER" | "DB_ERROR">>;
  update(id: number, fields: Partial<Project>): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOTHING_CHANGED">>;
  delete(id: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">>;
}
