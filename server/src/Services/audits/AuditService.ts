import { AuditLogDto } from "../../Domain/DTOs/audits/AuditLogDto";
import { PaginatedListDto } from "../../Domain/DTOs/audits/PaginatedListDto";
import { AuditLog } from "../../Domain/models/AuditLog";
import { IAuditRepository } from "../../Domain/repositories/audits/IAuditRepository";
import { IAuditService } from "../../Domain/services/audits/IAuditService";

export class AuditService implements IAuditService {
    public constructor(private readonly auditRepo: IAuditRepository) {}

    private toDto(log: AuditLog): AuditLogDto {
        return new AuditLogDto(log.id, log.userId, log.action, log.entity, log.entityId, log.meta, log.ipAddress, log.createdAt);
    }

    async getAllLogs(page: number, limit: number): Promise<PaginatedListDto<AuditLogDto>> {
        const logsList = await this.auditRepo.findAll(page, limit);
        const logs: AuditLogDto[] =  logsList.items.map((i) => this.toDto(i))
        return new PaginatedListDto(logs, logsList.total, logsList.pageSize, logsList.pageSize);
    }
    
    async log(params: Omit<AuditLogDto, 'id' | 'createdAt'>): Promise<AuditLogDto> {
        const entry = new AuditLog(0, params.userId, params.action, params.entity, params.entityId, params.ipAddress);
        const newLog = await this.auditRepo.create(entry);
        if(newLog.id === 0) return new AuditLogDto();
        return new AuditLogDto(newLog.id, newLog.userId, newLog.action, newLog.entity, newLog.entityId, newLog.meta, newLog.ipAddress, newLog.createdAt);
    }
}