import type { TagDto } from "../../../models/tags/TagType";
import type { ApiResponse } from "../../../models/responses/ApiResponse";

export interface IProjectTagApiService {
  addProjectTag(id: number, name: string): Promise<ApiResponse<TagDto>>;
  deleteTag(idProj: number, idTag: number): Promise<ApiResponse<void>>;
}
