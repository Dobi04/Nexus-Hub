import { ProjectTagDto } from "../../DTOs/projects/ProjectTagDto";
import { Result } from "../../types/Result";

export interface IProjectTagService {
    addTag(dto: ProjectTagDto): Promise<Result<ProjectTagDto, "FAILOVER" | "DB_ERROR" | "DUPLICATE">>;
    removeTag(id: number, tagId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND">>;
}