import type { NexusDto } from "../../models/nexus/NexusDto";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface INexusAPIService {
  getAll(page?: number, limit?: number): Promise<ApiResponse<{ items: NexusDto[]; total: number }>>;
  getById(id: number): Promise<ApiResponse<NexusDto>>;
  getByUserId(userId: number): Promise<ApiResponse<NexusDto[]>>;
  create(payload: Record<string, unknown>): Promise<ApiResponse<NexusDto>>;
  update(id: number, payload: Partial<NexusDto>): Promise<ApiResponse<void>>;
  delete(id: number): Promise<ApiResponse<void>>;
}
