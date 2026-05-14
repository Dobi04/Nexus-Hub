import { ProjectTag } from "../../models/ProjectTag";

export interface IProjectTagRepository {
    findByProjectId(projectId: number): Promise<ProjectTag[]>;
    addTag(tag: ProjectTag): Promise<ProjectTag>;
    removeTag(projectId: number, tagId: number): Promise<boolean>;
}