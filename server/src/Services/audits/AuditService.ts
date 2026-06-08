import { AuditLogDto } from "../../Domain/DTOs/audits/AuditLogDto";
import { PaginatedListDto } from "../../Domain/DTOs/audits/PaginatedListDto";
import { ServiceError } from "../../Domain/enums/ServiseError";
import { AuditLog } from "../../Domain/models/AuditLog";
import { IAuditRepository } from "../../Domain/repositories/audits/IAuditRepository";
import { IAuditService } from "../../Domain/services/audits/IAuditService";
import { Result } from "../../Domain/types/Result";

export class AuditService implements IAuditService {
    public constructor(private readonly auditRepo: IAuditRepository) {}

    private toDto(log: AuditLog): AuditLogDto {
        return new AuditLogDto(log.id, log.userId, log.action, log.entity, log.entityId, log.ipAddress, log.createdAt);
    }

    async getAllLogs(page: number, limit: number): Promise<Result<PaginatedListDto<AuditLogDto>>> {
        const logsList = await this.auditRepo.findAll(page, limit);
        if(logsList.isErr) 
            return Result.err((logsList.getError() ?? ServiceError.FAILED_GET),logsList.getErrorMessage() || "Failed to get all logs!");
        
        const listData = logsList.getValue()!;
        const logs: AuditLogDto[] =  logsList.getValue()!.items.map((i) => this.toDto(i));
        return Result.ok(new PaginatedListDto(logs, listData.total, listData.pageSize, listData.pageSize));
    }
    
    async log(params: Omit<AuditLogDto, 'id' | 'createdAt'>): Promise<Result<AuditLog>> {
        const entry = new AuditLog(0, params.userId, params.action, params.entity, params.entityId, params.ipAddress);
        if(entry.id <=0) { entry.userId=1;}
        const newLog = await this.auditRepo.create(entry);

        if (newLog.isErr)
            return Result.err((newLog.getError() ?? ServiceError.FAILED_CREATE),newLog.getErrorMessage() || "Failed to log!");
        
        return Result.ok(new AuditLogDto(newLog.getValue()!.id, newLog.getValue()!.userId,newLog.getValue()!.action, newLog.getValue()!.entity, newLog.getValue()!.entityId, newLog.getValue()!.ipAddress)) 
    }
}