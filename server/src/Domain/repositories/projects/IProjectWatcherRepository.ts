import { ProjectWatcher } from "../../models/ProjectWatcher";

export interface IProjectWatcherRepository {
    addWatcher(projectW: ProjectWatcher): Promise<boolean>;
    removeWatcher(projectW: ProjectWatcher): Promise<boolean>;
}