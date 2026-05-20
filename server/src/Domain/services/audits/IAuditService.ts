import { AuditLogDto } from "../../DTOs/audits/AuditLogDto";
import { PaginatedListDto } from "../../DTOs/audits/PaginatedListDto";

export interface IAuditService {
    getAllLogs(page: number, limit: number): Promise<PaginatedListDto<AuditLogDto>>;
}