import axios from "axios";
import type { PaginatedAuditDto } from "../../models/audit/AuditLogType";
import { readItem } from "../../helpers/local_storage";
import type { ApiResponse, IAuditApiService } from "./IAuditApiService";

const BASE = import.meta.env.VITE_API_URL + "audits";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

export const auditApi: IAuditApiService = {
  async getAuditLog(): Promise<ApiResponse<PaginatedAuditDto>> {
    return axios.get<ApiResponse<PaginatedAuditDto>>(`${BASE}/logs`, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to load audit logs"));
    },
}
