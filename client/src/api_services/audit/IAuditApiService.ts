import type { PaginatedAuditDto } from "../../models/audit/AuditLogType";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface IAuditApiService {
      getAuditLog(): Promise<ApiResponse<PaginatedAuditDto>>;
}