import { ProjectWatcherDto } from "../../Domain/DTOs/projects/ProjectWatchersDto";
import { ProjectWatcher } from "../../Domain/models/ProjectWatcher";
import { IProjectWatcherRepository } from "../../Domain/repositories/projects/IProjectWatcherRepository";
import { IProjectWatcherService } from "../../Domain/services/project/IProjectWatcherService";

export class ProjectWatcherService implements IProjectWatcherService {
    public constructor(private readonly projectWatcherRepo: IProjectWatcherRepository) {}

    async addWatcher(dto: ProjectWatcherDto): Promise<ProjectWatcherDto> {
        const projectW = new ProjectWatcher(dto.projectId, dto.userId);
        const result = await this.projectWatcherRepo.addWatcher(projectW);
        if(result.userId === 0 || result.projectId === 0) return new ProjectWatcherDto();
        return new ProjectWatcherDto(result.projectId, result.userId, result.username);
    }

    async removeMember(dto: ProjectWatcherDto): Promise<boolean>{
        const projectW = new ProjectWatcher(dto.projectId, dto.userId);

        const watchers = await this.projectWatcherRepo.findByProjectId(dto.projectId);
        const exists = watchers.some((w) => w.projectId === dto.projectId && w.userId === dto.userId);
        if(!exists) return false;
        
        return this.projectWatcherRepo.removeWatcher(projectW);
    }
}