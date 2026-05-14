import { IProjectTagService } from "../../Domain/services/project/IProjectTagService";
import { ProjectTagDto } from "../../Domain/DTOs/projects/ProjectTagDto";
import { ITagRepository } from "../../Domain/repositories/tags/ITagRepository";
import { ProjectTag } from "../../Domain/models/ProjectTag";
import { IProjectTagRepository } from "../../Domain/repositories/projects/IProjectTagRepository"; 

export class ProjectTagService implements IProjectTagService {
    constructor(
        private readonly tagRepo: ITagRepository,
        private readonly projectTagRepo: IProjectTagRepository
    ){}

    async addTag(dto: ProjectTagDto): Promise<ProjectTagDto> {
        const tags = await this.tagRepo.getAll();

        const exist = tags.some((t) => t.id === dto.tagId);
        if(exist) return new ProjectTagDto();

        const newTag = new ProjectTag(dto.projectId, dto.tagId);
        const result = await this.projectTagRepo.addTag(newTag);
        return new ProjectTagDto(result.projectId, result.tagId);
    }

    async removeTag(id: number, tagId: number): Promise<boolean> {
        const tags = await this.projectTagRepo.findByProjectId(id);
        const exists = tags.some((t) => t.tagId === tagId && t.projectId != 0);
        if(!exists) return false;
        return this.projectTagRepo.removeTag(id, tagId);
    }
}