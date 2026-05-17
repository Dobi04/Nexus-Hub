import { CreateTagDto } from "../../Domain/DTOs/tags/CreateTagDto";
import { TagDto } from "../../Domain/DTOs/tags/TagDto";
import { Tag } from "../../Domain/models/Tag";
import { ITagRepository } from "../../Domain/repositories/tags/ITagRepository";
import { ITagService } from "../../Domain/services/tags/ITagService";
import { Result } from "../../Domain/types/Result";

export class TagService implements ITagService{
    public constructor(private readonly tagRepo: ITagRepository) {}

    private toDto(t: Tag): TagDto {
        return new TagDto(t.id, t.name);
    }

    async getAll(): Promise<TagDto[]> {
        const tags = await this.tagRepo.getAll();
        return tags.map((t) => this.toDto(t));
    }

    async addTag(dto: CreateTagDto): Promise<Result<TagDto, "FAILOVER" | "DB_ERROR" | "ALREADY_EXISTS">> {
        const tags = await this.tagRepo.getAll();
        const exists = tags.some((t) => t.name === dto.name);
        if(exists) return { success: false, error: "ALREADY_EXISTS" };

        const tag = new Tag(0, dto.name);
        const result = await this.tagRepo.addTag(tag);
        if(result.success) return { success:true, value: this.toDto(result.value) }
        return result;  
    }

    async deleteTag(id: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND">> {
        const tags = await this.tagRepo.getAll();
        const exists = tags.some((t) => t.id === id);
        if(!exists) return { success: false, error: "NOT_FOUND"};
        return this.tagRepo.deleteTag(id);
    }
}