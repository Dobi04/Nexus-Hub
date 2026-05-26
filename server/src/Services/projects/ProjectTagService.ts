import { IProjectTagService } from "../../Domain/services/project/IProjectTagService";
import { ProjectTagDto } from "../../Domain/DTOs/projects/ProjectTagDto";
import { ITagRepository } from "../../Domain/repositories/tags/ITagRepository";
import { ProjectTag } from "../../Domain/models/ProjectTag";
import { IProjectTagRepository } from "../../Domain/repositories/projects/IProjectTagRepository"; 
import { Result } from "../../Domain/types/Result";
import { TagDto } from "../../Domain/DTOs/tags/TagDto";

export class ProjectTagService implements IProjectTagService {
    constructor(
        private readonly tagRepo: ITagRepository,
        private readonly projectTagRepo: IProjectTagRepository
    ){}

    async addTag(dto: ProjectTagDto): Promise<Result<ProjectTagDto, "FAILOVER" | "DB_ERROR" | "DUPLICATE">> {
        const tags = await this.tagRepo.getAll();
        var tag: TagDto;
        if(!tags.success) return { success: tags.success, error: tags.error };
        
        const exist = tags.value.filter((t) => t.name === dto.name);

        if(exist.length === 0){ 
            const res = await this.tagRepo.addTag({id: 0, name: dto.name, createdAt: new Date()});
            if(!res.success) return { success: false, error: res.error }
            tag = res.value;
        }else tag = exist[0];

        const newProjTag = new ProjectTag(dto.projectId, tag.id);
        const result = await this.projectTagRepo.addTag(newProjTag);

        if(!result.success) return result;
        return {success: true, value: dto};
    }

    async removeTag(id: number, tagId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND">> {
        const tags = await this.projectTagRepo.findByProjectId(id);
        if(!tags.success) return { success: tags.success, error: tags.error };

        const exists = tags.value.some((t) => t.tagId === tagId && t.projectId != 0);
        if(!exists) return { success: false, error: "NOT_FOUND" };

        return this.projectTagRepo.removeTag(id, tagId);
    }
}