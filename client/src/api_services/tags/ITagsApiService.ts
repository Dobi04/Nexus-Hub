import type { TagDto } from '../../models/tags/TagType';
import type { ApiResponse } from "../../models/responses/ApiResponse";

export interface ITagApiService
{
    getAll(): Promise<ApiResponse<TagDto[]>>
    delete(id: number): Promise<ApiResponse<void>>
    add(name: string): Promise<ApiResponse<TagDto>>;
}