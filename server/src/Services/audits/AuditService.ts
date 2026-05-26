import { AuditLogDto } from "../../Domain/DTOs/audits/AuditLogDto";
import { PaginatedListDto } from "../../Domain/DTOs/audits/PaginatedListDto";
import { AuditLog } from "../../Domain/models/AuditLog";
import { IAuditRepository } from "../../Domain/repositories/audits/IAuditRepository";
import { IAuditService } from "../../Domain/services/audits/IAuditService";
import { Result } from "../../Domain/types/Result";

export class AuditService implements IAuditService {
    public constructor(private readonly auditRepo: IAuditRepository) {}

    private toDto(log: AuditLog): AuditLogDto {
        return new AuditLogDto(log.id, log.userId, log.action, log.entity, log.entityId, log.meta, log.ipAddress, log.createdAt);
    }

    async getAllLogs(page: number, limit: number): Promise<Result<PaginatedListDto<AuditLogDto>, "DB_ERROR">> {
        const logsList = await this.auditRepo.findAll(page, limit);
        if(!logsList.success) return { success: logsList.success, error: logsList.error }
        
        const logs: AuditLogDto[] =  logsList.value.items.map((i) => this.toDto(i))
        return { 
            success: true, 
            value:  new PaginatedListDto(logs, logsList.value.total, logsList.value.pageSize, logsList.value.pageSize)
        };
    }
    
    async log(params: Omit<AuditLogDto, 'id' | 'createdAt'>): Promise<Result<AuditLog, "DB_ERROR" | "FAILOVER">> {
        const entry = new AuditLog(0, params.userId, params.action, params.entity, params.entityId, params.ipAddress);
        const newLog = await this.auditRepo.create(entry);

        if(!newLog.success) return { success: newLog.success, error: newLog.error };
        
        return { 
            success: true, 
            value: new AuditLogDto(newLog.value.id, newLog.value.userId, newLog.value.action, newLog.value.entity, newLog.value.entityId, newLog.value.meta, newLog.value.ipAddress, newLog.value.createdAt) 
        };
    }
}