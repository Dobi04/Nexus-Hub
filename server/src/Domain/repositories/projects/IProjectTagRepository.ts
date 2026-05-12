import { ProjectTag } from "../../models/ProjectTag";

export interface IProjectTagRepository {
    addTag(tag: ProjectTag): Promise<ProjectTag>;
    removeTag(projectId: number, tagId: number): Promise<boolean>;
}