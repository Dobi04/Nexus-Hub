import { ProjectTagDto } from "../../DTOs/projects/ProjectTagDto";

export interface IProjectTagService {
    addTag(dto: ProjectTagDto): Promise<ProjectTagDto>;
    removeTag(id: number, tagId: number): Promise<boolean>;
}