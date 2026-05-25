import { PaginatedListDto } from "../../DTOs/audits/PaginatedListDto";
import { AuditLog } from "../../models/AuditLog";
import { Result } from "../../types/Result";

export interface IAuditRepository {
    findAll(page: number, limit: number): Promise<Result<PaginatedListDto<AuditLog>, "DB_ERROR">>;
    create(log: AuditLog): Promise<Result<AuditLog, "DB_ERROR" | "FAILOVER">>;
}