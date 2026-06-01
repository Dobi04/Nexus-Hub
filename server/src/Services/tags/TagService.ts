import { CreateTagDto } from "../../Domain/DTOs/tags/CreateTagDto";
import { TagDto } from "../../Domain/DTOs/tags/TagDto";
import { Tag } from "../../Domain/models/Tag";
import { ITagRepository } from "../../Domain/repositories/tags/ITagRepository";
import { ITagService } from "../../Domain/services/tags/ITagService";
import { Result } from "../../Domain/types/Result";
import { IAuditService } from "../../Domain/services/audits/IAuditService";

export class TagService implements ITagService{
    public constructor(
        private readonly tagRepo: ITagRepository,
        private readonly auditService: IAuditService
    ) {}

    private toDto(t: Tag): TagDto {
        return new TagDto(t.id, t.name);
    }

    async getAll(): Promise<Result<TagDto[], "DB_ERROR">> {
        const tags = await this.tagRepo.getAll();
        if(!tags.success) return tags;
        return { success: true, value: tags.value.map((t) => this.toDto(t)) };
    }

    async addTag(dto: CreateTagDto): Promise<Result<TagDto, "FAILOVER" | "DB_ERROR" | "ALREADY_EXISTS">> {
        const tags = await this.tagRepo.getAll();
        if(!tags.success) return tags;

        const exists = tags.value.some((t) => t.name === dto.name);
        if(exists) return { success: false, error: "ALREADY_EXISTS" };

        const tag = new Tag(0, dto.name);
        const result = await this.tagRepo.addTag(tag);
        if(!result.success) return result;

        await this.auditService.log({
            userId: null,
            action: "TAG_ADD",
            entity: result.value.name,
            entityId: result.value.id,
            ipAddress: ''
        })

        return { success:true, value: this.toDto(result.value) };  
    }

    async deleteTag(id: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND">> {
        const tags = await this.tagRepo.getAll();
        if(!tags.success) return tags;

        const exists = tags.value.find((t) => t.id === id);
        if(!exists) return { success: false, error: "NOT_FOUND"};
        const result = await this.tagRepo.deleteTag(id);

        if(result.success) {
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