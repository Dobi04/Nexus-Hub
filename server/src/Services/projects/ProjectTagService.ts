import { IProjectTagService } from "../../Domain/services/project/IProjectTagService";
import { ProjectTagDto } from "../../Domain/DTOs/projects/ProjectTagDto";
import { ITagRepository } from "../../Domain/repositories/tags/ITagRepository";
import { ProjectTag } from "../../Domain/models/ProjectTag";
import { IProjectTagRepository } from "../../Domain/repositories/projects/IProjectTagRepository"; 
import { Result } from "../../Domain/types/Result";

export class ProjectTagService implements IProjectTagService {
    constructor(
        private readonly tagRepo: ITagRepository,
        private readonly projectTagRepo: IProjectTagRepository
    ){}

    async addTag(dto: ProjectTagDto): Promise<Result<ProjectTagDto, "FAILOVER" | "DB_ERROR" | "DUPLICATE">> {
        const tags = await this.tagRepo.getAll();

        const exist = tags.some((t) => t.id === dto.tagId);
        if(exist) return { success: false, error: "DUPLICATE" };

        const newTag = new ProjectTag(dto.projectId, dto.tagId, dto.name);
        const result = await this.projectTagRepo.addTag(newTag);
        if(!result.success) return result;
        return {success: true, value: dto};
    }

    async removeTag(id: number, tagId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND">> {
        const tags = await this.projectTagRepo.findByProjectId(id);
        const exists = tags.some((t) => t.tagId === tagId && t.projectId != 0);
        if(!exists) return { success: false, error: "NOT_FOUND" };
        return this.projectTagRepo.removeTag(id, tagId);
    }
}