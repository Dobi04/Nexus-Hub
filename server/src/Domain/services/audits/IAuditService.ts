import { AuditLogDto } from "../../DTOs/audits/AuditLogDto";
import { PaginatedListDto } from "../../DTOs/audits/PaginatedListDto";
import { AuditLog } from "../../models/AuditLog";
import { Result } from "../../types/Result";

export interface IAuditService {
    getAllLogs(page: number, limit: number): Promise<Result<PaginatedListDto<AuditLogDto>, "DB_ERROR">>;
    log(params: Omit<AuditLogDto, 'id' | 'createdAt'>): Promise<Result<AuditLog, "DB_ERROR" | "FAILOVER">>;
}