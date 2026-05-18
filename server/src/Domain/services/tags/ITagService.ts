import { CreateTagDto } from "../../DTOs/tags/CreateTagDto";
import { TagDto } from "../../DTOs/tags/TagDto";
import { Result } from "../../types/Result";

export interface ITagService {
    getAll(): Promise<TagDto[]>;
    addTag(dto: CreateTagDto): Promise<Result<TagDto, "FAILOVER" | "DB_ERROR" | "ALREADY_EXISTS">>;
    deleteTag(id: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND">>;
}