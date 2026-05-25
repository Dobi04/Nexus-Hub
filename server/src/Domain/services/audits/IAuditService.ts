import { AuditLogDto } from "../../DTOs/audits/AuditLogDto";
import { PaginatedListDto } from "../../DTOs/audits/PaginatedListDto";
import { Result } from "../../types/Result";

export interface IAuditService {
    getAllLogs(page: number, limit: number): Promise<Result<PaginatedListDto<AuditLogDto>, "DB_ERROR">>;
}