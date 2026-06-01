import { Tag } from "../../models/Tag";
import { Result } from "../../types/Result";

export interface ITagRepository {
    getAll(): Promise<Result<Tag[]>>;
    addTag(tag: Tag): Promise<Result<Tag>>;
    deleteTag(id: number): Promise<Result<boolean>>;
}