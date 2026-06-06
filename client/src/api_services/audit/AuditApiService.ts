import { api, err } from "../../api_client/apiClientWrap";
import type { PaginatedAuditDto } from "../../models/audit/AuditLogType";
import type { IAuditApiService } from "./IAuditApiService";
import type { ApiResponse } from '../../models/responses/ApiResponse';

const BASE = 'audits';

export const auditApi: IAuditApiService = {
  async getAuditLog(): Promise<ApiResponse<PaginatedAuditDto>> {
    return api.get<ApiResponse<PaginatedAuditDto>>(`${BASE}/logs`)
      .then(r => r.data).catch(e => err(e, "Failed to load audit logs"));
    },
}
