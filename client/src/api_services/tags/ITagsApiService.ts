import type { TagDto } from '../../models/tags/TagType';


export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface ITagApiService
{
    getAll(): Promise<ApiResponse<TagDto[]>>
    delete(id: number): Promise<ApiResponse<void>>
    add(name: string): Promise<ApiResponse<TagDto>>;
}