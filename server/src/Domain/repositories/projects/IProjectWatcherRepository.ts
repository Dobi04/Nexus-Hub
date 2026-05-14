import { ProjectWatcher } from "../../models/ProjectWatcher";

export interface IProjectWatcherRepository {
    findByProjectId(projectId: number): Promise<ProjectWatcher[]>;
    addWatcher(projectW: ProjectWatcher): Promise<ProjectWatcher>;
    removeWatcher(projectW: ProjectWatcher): Promise<boolean>;
}