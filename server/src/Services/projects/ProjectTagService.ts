import { IProjectTagService } from "../../Domain/services/project/IProjectTagService";
import { ProjectTagDto } from "../../Domain/DTOs/projects/ProjectTagDto";
import { ITagRepository } from "../../Domain/repositories/tags/ITagRepository";
import { ProjectTag } from "../../Domain/models/ProjectTag";
import { IProjectTagRepository } from "../../Domain/repositories/projects/IProjectTagRepository"; 
import { Result } from "../../Domain/types/Result";
import { TagDto } from "../../Domain/DTOs/tags/TagDto";
import { IAuditService } from "../../Domain/services/audits/IAuditService";
import { ServiceError } from "../../Domain/enums/ServiseError";

export class ProjectTagService implements IProjectTagService {
    constructor(
        private readonly tagRepo: ITagRepository,
        private readonly projectTagRepo: IProjectTagRepository,
        private readonly auditService: IAuditService
    ){}

    async addTag(dto: ProjectTagDto): Promise<Result<ProjectTagDto>> {
        const tags = await this.tagRepo.getAll();
        var tag: TagDto;
        if(tags.isErr) 
            return Result.err(tags.getError() ?? ServiceError.FAILED_GET, tags.getErrorMessage() || "Failed to get tags!");
        
        const exist = tags.getValue()!.filter((t) => t.name === dto.name);

        if(exist.length === 0){ 
            const res = await this.tagRepo.addTag({id: 0, name: dto.name, createdAt: new Date()});
            if(res.isErr) 
                return Result.err(res.getError() ?? ServiceError.FAILED_CREATE, res.getErrorMessage() || "Failed to create a tag!");
            tag = res.getValue()!;
        }else tag = exist[0];

        const newProjTag = new ProjectTag(dto.projectId, tag.id);
        const result = await this.projectTagRepo.addTag(newProjTag);

        if(result.isErr) 
            return Result.err(result.getError() ?? ServiceError.FAILED_CREATE, result.getErrorMessage() || "Failed to add tag to project!");

        await this.auditService.log({ 
            userId: null,
            action: "PROJECT_TAG_ADD",
            entity: result.getValue()!.name,
            entityId: result.getValue()!.projectId,
            ipAddress: ''                  
        });
        return Result.ok(new ProjectTag(result.getValue()!.projectId,result.getValue()!.tagId, dto.name, result.getValue()!.addedAt));
    }

    async removeTag(id: number, tagId: number): Promise<Result<boolean>> {
        const tags = await this.projectTagRepo.findByProjectId(id);
        if(tags.isErr) 
            return Result.err(tags.getError() ?? ServiceError.FAILED_GET, tags.getErrorMessage() || "Failed to check available tags!");

        const exists = tags.getValue()!.some((t) => t.tagId === tagId && t.projectId != 0);
        if(!exists) 
            return Result.err(ServiceError.FAILED_GET, "Failed to find any tags to remove!");

        const removed = await this.projectTagRepo.removeTag(id, tagId);
        if(removed.isErr) 
            Result.err(removed.getError() ?? ServiceError.FAILED_DELETE, removed.getErrorMessage() || "Failed to remove any tags!");

        await this.auditService.log({ 
            userId: null,
            action: "PROJECT_TAG_REMOVE",
            entity: tags.getValue()![0].name,
            entityId: id,
            ipAddress: ''                  
        });
        return Result.ok(true);
    }
}