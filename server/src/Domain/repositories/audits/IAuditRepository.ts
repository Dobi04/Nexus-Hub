import { PaginatedListDto } from "../../DTOs/audits/PaginatedListDto";
import { AuditLog } from "../../models/AuditLog";
import { Result } from "../../types/Result";

export interface IAuditRepository {
    findAll(page: number, limit: number): Promise<Result<PaginatedListDto<AuditLog>>>;
    create(log: AuditLog): Promise<Result<AuditLog, "FAILOVER" | "DB_ERROR">>;
}