import { PaginatedListDto } from "../../DTOs/audits/PaginatedListDto";
import { AuditLog } from "../../models/AuditLog";

export interface IAuditRepository {
    findAll(page: number, limit: number): Promise<PaginatedListDto<AuditLog>>;
    create(log: AuditLog): Promise<AuditLog>;
}