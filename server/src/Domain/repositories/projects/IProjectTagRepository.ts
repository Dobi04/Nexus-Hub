import { ProjectTag } from "../../models/ProjectTag";
import { Result } from "../../types/Result";

export interface IProjectTagRepository {
    findByProjectId(projectId: number): Promise<Result<ProjectTag[], "DB_ERROR">>;
    addTag(tag: ProjectTag): Promise<Result<ProjectTag, "FAILOVER" | "DB_ERROR">>;
    removeTag(projectId: number, tagId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">>
}