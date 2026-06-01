import { ProjectWatcherDto } from "../../DTOs/projects/ProjectWatchersDto";
import { Result } from "../../types/Result";

export interface IProjectWatcherService {
    addWatcher(dto: ProjectWatcherDto, username: string): Promise<Result<ProjectWatcherDto>>;
    removeMember(dto: ProjectWatcherDto): Promise<Result<boolean>>;
}