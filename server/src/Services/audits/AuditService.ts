import { AuditLogDto } from "../../Domain/DTOs/audits/AuditLogDto";
import { PaginatedListDto } from "../../Domain/DTOs/audits/PaginatedListDto";
import { IAuditRepository } from "../../Domain/repositories/audits/IAuditRepository";
import { IAuditService } from "../../Domain/services/audits/IAuditService";

export class AuditService implements IAuditService {
    public constructor(private readonly auditRepo: IAuditRepository) {}

    async getAllLogs(page: number, limit: number): Promise<PaginatedListDto<AuditLogDto>> {
        return this.auditRepo.findAll(page, limit);
    } 
}