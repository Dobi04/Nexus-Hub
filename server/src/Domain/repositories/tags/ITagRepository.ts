import { Tag } from "../../models/Tag";
import { Result } from "../../types/Result";

export interface ITagRepository {
    getAll(): Promise<Result<Tag[], "DB_ERROR">>;
    addTag(tag: Tag): Promise<Result<Tag, "FAILOVER" | "DB_ERROR">>;
    deleteTag(id: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">>;
}