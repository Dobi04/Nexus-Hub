import { Tag } from "../../models/Tag";

export interface ITagRepository {
    getAll(): Promise<Tag[]>;
    addTag(tag: Tag): Promise<Tag>;
    deleteTag(id: number): Promise<boolean>;
}