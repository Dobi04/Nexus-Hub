import { ProjectTag } from "../../models/ProjectTag";
import { Result } from "../../types/Result";

export interface IProjectTagRepository {
    findByProjectId(projectId: number): Promise<Result<ProjectTag[]>>;
    addTag(tag: ProjectTag): Promise<Result<ProjectTag>>;
    removeTag(projectId: number, tagId: number): Promise<Result<boolean>>
}