import { CreateTagDto } from "../../DTOs/tags/CreateTagDto";
import { TagDto } from "../../DTOs/tags/TagDto";

export interface ITagService {
    getAll(): Promise<TagDto[]>;
    addTag(dto: CreateTagDto): Promise<TagDto>;
    deleteTag(id: number): Promise<boolean>;
}