import { CreateTagDto } from "../../Domain/DTOs/tags/CreateTagDto";
import { TagDto } from "../../Domain/DTOs/tags/TagDto";
import { Tag } from "../../Domain/models/Tag";
import { ITagRepository } from "../../Domain/repositories/tags/ITagRepository";
import { ITagService } from "../../Domain/services/tags/ITagService";
import { Result } from "../../Domain/types/Result";
import { IAuditService } from "../../Domain/services/audits/IAuditService";
import { ServiceError } from "../../Domain/enums/ServiseError";

export class TagService implements ITagService{
    public constructor(
        private readonly tagRepo: ITagRepository,
        private readonly auditService: IAuditService
    ) {}

    private toDto(t: Tag): TagDto {
        return new TagDto(t.id, t.name);
    }

    async getAll(): Promise<Result<TagDto[]>> {
        const tags = await this.tagRepo.getAll();
        if(tags.isErr) 
            return Result.err(tags.getError() ?? ServiceError.FAILED_GET, tags.getErrorMessage() || "Failed to get any tags!");
        return Result.ok(tags.getValue()!.map((t) => this.toDto(t)));
    }

    async addTag(dto: CreateTagDto): Promise<Result<TagDto>> {
        const tags = await this.tagRepo.getAll();
        if(tags.isErr) 
            return Result.err(tags.getError() ?? ServiceError.FAILED_GET, tags.getErrorMessage() || "Failed to get any tags!");

        const exists = tags.getValue()!.some((t) => t.name === dto.name);
        if(exists) 
            return Result.err(ServiceError.FAILED_CREATE, "Tag already exists!");

        const tag = new Tag(0, dto.name);
        const result = await this.tagRepo.addTag(tag);
        if(result.isErr) 
            return Result.err(result.getError() ?? ServiceError.FAILED_CREATE, result.getErrorMessage() || "Failed to create tag!");

        await this.auditService.log({
            userId: null,
            action: "TAG_ADD",
            entity: result.getValue()!.name,
            entityId: result.getValue()!.id,
            ipAddress: ''
        })

        return Result.ok(this.toDto(result.getValue()!));  
    }

    async deleteTag(id: number): Promise<Result<boolean>> {
        const tags = await this.tagRepo.getAll();
        if(tags.isErr) 
            return Result.err(tags.getError() ?? ServiceError.FAILED_GET, tags.getErrorMessage() || "Failed to find any tags to delete!");

        const exists = tags.getValue()!.find((t) => t.id === id);
        if(!exists) 
            return Result.err( ServiceError.FAILED_GET, "Failed to find any tags to delete!");
        const result = await this.tagRepo.deleteTag(id);

        if(result.isOk) {
            await this.auditService.log({
                userId: null,
                action: "TAG_REMOVE",
                entity: exists.name,
                entityId: id,
                ipAddress: ''
            })
        }

        return result;
    }
}