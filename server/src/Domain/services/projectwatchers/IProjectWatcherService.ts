import { ProjectWatcherDto } from "../../DTOs/projectwatchers/ProjectWatchersDto";

export interface IProjectWatcherService {
    addWatcher(dto: ProjectWatcherDto): Promise<boolean>;
    removeMember(dto: ProjectWatcherDto): Promise<boolean>;
}