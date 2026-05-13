import { ProjectWatcherDto } from "../../Domain/DTOs/projects/ProjectWatchersDto";
import { ProjectWatcher } from "../../Domain/models/ProjectWatcher";
import { IProjectWatcherRepository } from "../../Domain/repositories/projects/IProjectWatcherRepository";
import { IProjectWatcherService } from "../../Domain/services/project/IProjectWatcherService";

export class ProjectWatcherService implements IProjectWatcherService {
    public constructor(private readonly projectWatcherRepo: IProjectWatcherRepository) {}

    async addWatcher(dto: ProjectWatcherDto): Promise<boolean>{
        const projectW = new ProjectWatcher(dto.projectId, dto.userId);
        return this.projectWatcherRepo.addWatcher(projectW);
    }

    async removeMember(dto: ProjectWatcherDto): Promise<boolean>{
        const projectW = new ProjectWatcher(dto.projectId, dto.userId);
        return this.projectWatcherRepo.removeWatcher(projectW);
    }
}