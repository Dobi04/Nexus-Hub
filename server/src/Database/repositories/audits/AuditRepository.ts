import { ResultSetHeader, RowDataPacket } from "mysql2";
import { PaginatedListDto } from "../../../Domain/DTOs/audits/PaginatedListDto";
import { AuditLog } from "../../../Domain/models/AuditLog";
import { IAuditRepository } from "../../../Domain/repositories/audits/IAuditRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export class AuditRepository implements IAuditRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService
    ) {}

    private map(r: RowDataPacket): AuditLog {
        return new AuditLog(r.ID, r.USER_ID ?? null, r.ACTION, r.ENTITY, r.ENTITY_ID, r.META, r.IP_ADDRESS, new Date(r.CREATED_AT)
        );
    }

    async findAll(page: number, limit: number): Promise<PaginatedListDto<AuditLog>> {
        const res = await this.db.getReadConnection();
        if(!res) return new PaginatedListDto([], 0, page, limit);

        const offset = Math.max(0, Math.floor((page - 1)* limit));
        const lim = Math.max(1, Math.floor(limit));
        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM audits ORDER BY CREATED_AT DECS LIMIT ? OFFSET ?`, [lim, offset]);
            const logs: AuditLog[] = rows.map((r) => this.map(r));
            const [cnt] = await res.conn.execute<RowDataPacket[]>(`SELECT COUNT(*) as total FROM audits`);
            return new PaginatedListDto(logs, cnt[0]?.total ?? 0, page, limit);
        } catch (err) {
            this.logger.error("AuditRepository", "findAll failed", err);
            return new PaginatedListDto([], 0, page, limit);
        } finally { res.conn.release(); }
    }

    async create(log: AuditLog): Promise<AuditLog> {
        const res = await this.db.getWriteConnection();
        if (!res) return new AuditLog();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO audits (USER_ID, ACTION, ENTITY, ENTITY_ID, META, IP_ADDRESS) VALUES (?, ?, ?, ?, ?, ?)`, [log.userId ?? null, log.action, log.entity ?? null, log.entityId ?? null, log.meta ?? null, log.ipAddress ?? null]);
            if (result.insertId === 0) return new AuditLog();
            return new AuditLog(result.insertId, log.userId, log.action, log.entity, log.entityId, log.meta, log.ipAddress);
        } catch(err) {
            this.logger.error("AuditRepository", "create failed", err);
            return new AuditLog();
        }
    }
}