import { ProjectWatcherDto } from "../../DTOs/projects/ProjectWatchersDto";
import { Result } from "../../types/Result";

export interface IProjectWatcherService {
    addWatcher(dto: ProjectWatcherDto, username: string): Promise<Result<ProjectWatcherDto, "FAILOVER" | "DUPLICATE" | "DB_ERROR">>;
    removeMember(dto: ProjectWatcherDto): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND">>;
}