import { ProjectWatcherDto } from "../../DTOs/projects/ProjectWatchersDto";

export interface IProjectWatcherService {
    addWatcher(dto: ProjectWatcherDto): Promise<ProjectWatcherDto>;
    removeMember(dto: ProjectWatcherDto): Promise<boolean>;
}