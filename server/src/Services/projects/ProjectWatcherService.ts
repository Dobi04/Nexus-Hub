import { ProjectWatcherDto } from "../../Domain/DTOs/projects/ProjectWatchersDto";
import { ProjectWatcher } from "../../Domain/models/ProjectWatcher";
import { IProjectWatcherRepository } from "../../Domain/repositories/projects/IProjectWatcherRepository";
import { IAuditService } from "../../Domain/services/audits/IAuditService";
import { IProjectWatcherService } from "../../Domain/services/project/IProjectWatcherService";
import { Result } from '../../Domain/types/Result';
import { UserRepository } from '../../Database/repositories/users/UserRepository';
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";

export class ProjectWatcherService implements IProjectWatcherService {
    public constructor(
        private readonly projectWatcherRepo: IProjectWatcherRepository,
        private readonly userRepository: IUserRepository,
        private readonly auditService: IAuditService
    ) {}

    private toDto(projectW: ProjectWatcher): ProjectWatcherDto {
        return new ProjectWatcherDto(projectW.projectId, projectW.userId, projectW.username);
    }

    async addWatcher(dto: ProjectWatcherDto, username: string): Promise<Result<ProjectWatcherDto, "FAILOVER" | "DUPLICATE" | "DB_ERROR">> {
        const projectW = new ProjectWatcher(dto.projectId, dto.userId, dto.username);

        const watchers = await this.projectWatcherRepo.findByProjectId(dto.projectId);
        if(!watchers.success) return { success: watchers.success, error: watchers.error };

        const exists = watchers.value.some((w) => w.projectId === dto.projectId && w.userId === dto.userId);
        if(exists) return { success: false,  error: "DUPLICATE"};

        const users = await this.userRepository.findByUsername(dto.username);
        if(users.id === 0) return { success: false, error: "DB_ERROR" }

        projectW.userId = users.id;

        const result = await this.projectWatcherRepo.addWatcher(projectW);
        if(!result.success) return result;
        
        await this.auditService.log({
            userId: null,
            action: "PROJECT_WATCHER_ADD",
            entity: result.value.username,
            entityId: result.value.projectId,
            ipAddress:  "",
        });

        return {success: true, value: this.toDto(result.value)}
    }

    async removeMember(dto: ProjectWatcherDto): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND">> {
        const projectW = new ProjectWatcher(dto.projectId, dto.userId);

        const watchers = await this.projectWatcherRepo.findByProjectId(dto.projectId);
        if(!watchers.success) return { success: watchers.success, error: watchers.error };

        const exists = watchers.value.some((w) => w.projectId === dto.projectId && w.username === dto.username);
        if(!exists) return { success: false, error: "NOT_FOUND" };
        
        const user = await this.userRepository.findByUsername(dto.username);
        if(user.id === 0) return { success: false, error: "NOT_FOUND" }

        projectW.userId = user.id;

        const removed = await this.projectWatcherRepo.removeWatcher(projectW);

        if(removed.success) {
            await this.auditService.log({
                userId: null,
                action: "PROJECT_WATCHER_REMOVE",
                entity: projectW.username,
                entityId: projectW.projectId,
                ipAddress:  "",
            });
        }

        return removed;
    }
}