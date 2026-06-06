import { ResultSetHeader, RowDataPacket } from "mysql2";
import { PaginatedListDto } from "../../../Domain/DTOs/audits/PaginatedListDto";
import { AuditLog } from "../../../Domain/models/AuditLog";
import { IAuditRepository } from "../../../Domain/repositories/audits/IAuditRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { Result } from "../../../Domain/types/Result";
import { RepositoryError } from "../../../Domain/enums/RepositoryError";
import { mapRepositoryError } from "../../../Domain/types/ResultError";

export class AuditRepository implements IAuditRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    private map(r: RowDataPacket): AuditLog {
        return new AuditLog(r.ID, r.USER_ID ?? 0, r.ACTION, r.ENTITY, r.ENTITY_ID, r.IP_ADDRESS, new Date(r.CREATED_AT));
    }

    async findAll(page: number, limit: number): Promise<Result<PaginatedListDto<AuditLog>>> {
        const res = await this.db.getReadConnection();
        if(!res.success) 
            return Result.err(RepositoryError.DB_ERROR);

        const offset = Math.max(0, Math.floor((page - 1)* limit));
        const lim = Math.max(1, Math.floor(limit));
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>( `SELECT * FROM audits ORDER BY CREATED_AT DESC LIMIT ${lim} OFFSET ${offset}`);
            const logs: AuditLog[] = rows.map((r) => this.map(r));
            const [cnt] = await res.conn.execute<RowDataPacket[]>(`SELECT COUNT(*) as total FROM audits`);
            return Result.ok(new PaginatedListDto(logs, cnt[0]?.total ?? 0, page, limit));
        } catch (err) {
            this.logger.error("AuditRepository", "findAll failed", err);
            return mapRepositoryError(err);
        } finally { res.conn.release(); }
    }

    async create(log: AuditLog): Promise<Result<AuditLog>> {
        const res = await this.db.getWriteConnection();
        if (!res.success) {
            if(res.message === "MASTER_FAILOVER")
            {
                return Result.err(RepositoryError.FAILOVER, "Cannot create any audits right now!"); 
            }
            return Result.err(RepositoryError.DB_ERROR);
        }      

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO audits (USER_ID, ACTION, ENTITY, ENTITY_ID, IP_ADDRESS) VALUES (?, ?, ?, ?, ?)`, [log.userId ?? 0, log.action, log.entity, log.entityId, log.ipAddress]);
            if (result.insertId === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to create any new audit logs!");
            return Result.ok(new AuditLog(result.insertId, log.userId, log.action, log.entity, log.entityId, log.ipAddress));
        } catch(err) {
            this.logger.error("AuditRepository", "create failed", err);
            return  mapRepositoryError(err);
        }
    }
}