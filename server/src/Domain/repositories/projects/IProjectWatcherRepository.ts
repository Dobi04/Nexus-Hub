import { ProjectWatcher } from "../../models/ProjectWatcher";
import { Result } from "../../types/Result";

export interface IProjectWatcherRepository {
    findByProjectId(projectId: number): Promise<Result<ProjectWatcher[]>>;
    addWatcher(projectW: ProjectWatcher): Promise<Result<ProjectWatcher>>;
    removeWatcher(projectW: ProjectWatcher): Promise<Result<boolean>>;
}