import { ProjectWatcherDto } from "../../DTOs/projects/ProjectWatchersDto";

export interface IProjectWatcherService {
    addWatcher(dto: ProjectWatcherDto): Promise<boolean>;
    removeMember(dto: ProjectWatcherDto): Promise<boolean>;
}