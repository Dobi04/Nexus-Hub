import { CreateTagDto } from "../../DTOs/tags/CreateTagDto";
import { TagDto } from "../../DTOs/tags/TagDto";
import { Result } from "../../types/Result";

export interface ITagService {
    getAll(): Promise<Result<TagDto[]>>;
    addTag(dto: CreateTagDto): Promise<Result<TagDto>>;
    deleteTag(id: number): Promise<Result<boolean>>;
}