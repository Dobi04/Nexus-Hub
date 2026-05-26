import { ProjectWatcher } from "../../models/ProjectWatcher";
import { Result } from "../../types/Result";

export interface IProjectWatcherRepository {
    findByProjectId(projectId: number): Promise<Result<ProjectWatcher[], "DB_ERROR">>;
    addWatcher(projectW: ProjectWatcher): Promise<Result<ProjectWatcher, "FAILOVER" | "DB_ERROR">>;
    removeWatcher(projectW: ProjectWatcher): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">>;
}