import { ProjectWatcherDto } from "../../Domain/DTOs/projects/ProjectWatchersDto";
import { ProjectWatcher } from "../../Domain/models/ProjectWatcher";
import { IProjectWatcherRepository } from "../../Domain/repositories/projects/IProjectWatcherRepository";
import { IAuditService } from "../../Domain/services/audits/IAuditService";
import { IProjectWatcherService } from "../../Domain/services/project/IProjectWatcherService";
import { Result } from '../../Domain/types/Result';
import { UserRepository } from '../../Database/repositories/users/UserRepository';
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { ServiceError } from "../../Domain/enums/ServiseError";
import { ITeamMemberRepository } from "../../Domain/repositories/teams/ITeamMemberRepository";
import { IProjectRepository } from "../../Domain/repositories/projects/IProjectRepository";
import { User } from "../../Domain/models/User";

export class ProjectWatcherService implements IProjectWatcherService {
    public constructor(
        private readonly projectWatcherRepo: IProjectWatcherRepository,
        private readonly userRepository: IUserRepository,
        private readonly auditService: IAuditService,
        private readonly teamMemberRepo: ITeamMemberRepository,
        private readonly projectRepo: IProjectRepository,
    ) {}

    private toDto(projectW: ProjectWatcher): ProjectWatcherDto {
        return new ProjectWatcherDto(projectW.projectId, projectW.userId, projectW.username);
    }

    async addWatcher(dto: ProjectWatcherDto, username: string): Promise<Result<ProjectWatcherDto>> {
        const projectW = new ProjectWatcher(dto.projectId, dto.userId, dto.username);

        const watchers = await this.projectWatcherRepo.findByProjectId(dto.projectId);
        if(watchers.isErr) 
            return Result.err(watchers.getError() ?? ServiceError.FAILED_GET, watchers.getErrorMessage() || "Failed to check existing watchers!");

        const exists = watchers.getValue()!.some((w) => w.projectId === dto.projectId && w.username === dto.username);
        if(exists) 
            return Result.err(ServiceError.FAILED_CREATE, "Watcher already exists!");

        const users = await this.userRepository.findByUsername(dto.username);
        if(users.id === 0) return Result.err(ServiceError.FAILED_GET, "Failed to get all available users!");

        const isMember = await this.checkMember(users, dto.projectId);
        if (isMember.isErr) return Result.err(isMember.getError() ?? ServiceError.FAILED_CREATE, isMember.getErrorMessage() || "User is not a part of the team that this task belong to!");

        projectW.userId = users.id;

        const result = await this.projectWatcherRepo.addWatcher(projectW);
        if(result.isErr) 
            return Result.err(result.getError() ?? ServiceError.FAILED_CREATE, result.getErrorMessage() || "Failed to add any new watchers!");
        
        await this.auditService.log({
            userId: dto.userId,
            action: "PROJECT_WATCHER_ADD",
            entity: result.getValue()!.username,
            entityId: result.getValue()!.projectId,
            ipAddress:  "",
        });

        return Result.ok(this.toDto(result.getValue()!));
    }

    async removeMember(dto: ProjectWatcherDto): Promise<Result<boolean>> {
        const projectW = new ProjectWatcher(dto.projectId, dto.userId);

        const watchers = await this.projectWatcherRepo.findByProjectId(dto.projectId);
        if(watchers.isErr) 
            return Result.err(watchers.getError() ?? ServiceError.FAILED_GET, watchers.getErrorMessage() || "Failed to get available watchers!");

        const exists = watchers.getValue()!.some((w) => w.projectId === dto.projectId && w.username === dto.username);
        if(!exists) return Result.err(ServiceError.FAILED_GET, "No watcher found to remove!");
        
        const user = await this.userRepository.findByUsername(dto.username);
        if(user.id === 0) return Result.err(ServiceError.FAILED_GET, "No user found to match watcher!");

        projectW.userId = user.id;

        const removed = await this.projectWatcherRepo.removeWatcher(projectW);

        if(removed.isOk) {
            await this.auditService.log({
                userId: dto.userId,
                action: "PROJECT_WATCHER_REMOVE",
                entity: projectW.username,
                entityId: projectW.projectId,
                ipAddress:  "",
            });
        }

        return removed;
    }

    async checkMember(users: User, project_id: number): Promise<Result<boolean>>{
        const project = await this.projectRepo.findById(project_id);
        if(project.isErr)
                return Result.err(project.getError() ?? ServiceError.FAILED_GET, project.getErrorMessage() || "Failed to get project to check if the new watcher is in the projects team!");
                const members = await this.teamMemberRepo.findByTeamId(project.getValue().teamId);
        if(members.isErr)
                return Result.err(members.getError() ?? ServiceError.FAILED_GET, members.getErrorMessage() || "Failed to get members to check if the new watcher is in the projects team!");

        if(!members.getValue().some(member=> member.userId == users.id))
                return Result.err(ServiceError.FAILED_CREATE, "User is not a part of a projects team and cannot be added as a watcher!");

        return Result.ok(true);
    }
}