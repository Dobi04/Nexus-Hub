import { CreateTagDto } from "../../Domain/DTOs/tags/CreateTagDto";
import { TagDto } from "../../Domain/DTOs/tags/TagDto";
import { Tag } from "../../Domain/models/Tag";
import { ITagRepository } from "../../Domain/repositories/tags/ITagRepository";
import { ITagService } from "../../Domain/services/tags/ITagService";

export class TagService implements ITagService{
    public constructor(private readonly tagRepo: ITagRepository) {}

    private toDto(t: Tag): TagDto {
        return new TagDto(t.id, t.name);
    }

    async getAll(): Promise<TagDto[]> {
        const tags = await this.tagRepo.getAll();
        return tags.map((t) => this.toDto(t));
    }

    async addTag(dto: CreateTagDto): Promise<TagDto> {
        const tag = new Tag(0, dto.name);
        const result = await this.tagRepo.addTag(tag);
        return result.id === 0 ? new TagDto() : this.toDto(result);
    }

    async deleteTag(id: number): Promise<boolean> {
        const tags = await this.tagRepo.getAll();
        const exists = tags.some((t) => t.id === id);
        if(!exists) return false;
        return this.tagRepo.deleteTag(id);
    }
}