import { ProjectTagDto } from "../../DTOs/projects/ProjectTagDto";
import { Result } from "../../types/Result";

export interface IProjectTagService {
    addTag(dto: ProjectTagDto): Promise<Result<ProjectTagDto>>;
    removeTag(id: number, tagId: number): Promise<Result<boolean>>;
}