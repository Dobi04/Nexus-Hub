import type { PaginatedAuditDto } from "../../models/audit/AuditLogType";
import type { ApiResponse } from "../../models/responses/ApiResponse";

export interface IAuditApiService {
      getAuditLog(): Promise<ApiResponse<PaginatedAuditDto>>;
}