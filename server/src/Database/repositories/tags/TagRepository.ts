import { ResultSetHeader, RowDataPacket } from "mysql2";
import { ITagRepository } from "../../../Domain/repositories/tags/ITagRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { Tag } from "../../../Domain/models/Tag";
import { Result } from "../../../Domain/types/Result";
import { RepositoryError } from "../../../Domain/enums/RepositoryError";
import { mapRepositoryError } from "../../../Domain/types/ResultError";

export class TagRepository implements ITagRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}

    private map(r: RowDataPacket): Tag {
        return new Tag(r.ID, r.NAME, r.CREATED_AT);
    }

    async getAll(): Promise<Result<Tag[]>> {
        const res = await this.db.getReadConnection();
        if (!res.success) 
            return Result.err(RepositoryError.DB_ERROR);

        try {
            const [result] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM tags`);
            return Result.ok(result.map((r) => this.map(r)));
        } catch(err) {
            this.logger.error("TagRepository", "getAll failed", err);
            return mapRepositoryError(err);
        } finally { res.conn.release(); }
    }

    async addTag(tag: Tag): Promise<Result<Tag>> {
        const res = await this.db.getWriteConnection();
        if (!res.success){
            if(this.db.isSystemPromoting()) {
                return Result.err(RepositoryError.FAILOVER, "Cannot add any tags right now!");
            }
            return Result.err(RepositoryError.DB_ERROR);
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO tags (NAME) VALUES (?)`, [tag.name]);
            if(result.insertId === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to add new tag!");
            return Result.ok(new Tag(result.insertId, tag.name, new Date()));
        } catch(err) {
            this.logger.error("TagRepository", "addTag failed", err);
            return mapRepositoryError(err);
        } finally { res.conn.release(); }
    }

    async deleteTag(id: number): Promise<Result<boolean>> {
        const res = await this.db.getWriteConnection();
        if (!res.success){
            if(this.db.isSystemPromoting()) {
                return Result.err(RepositoryError.FAILOVER, "Cannot delete any tags right now!");
            }
            return Result.err(RepositoryError.DB_ERROR);
        }

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM tags WHERE ID = ?`, [id]);
            if(result.affectedRows === 0) {
                return Result.err(RepositoryError.NOTHING_CHANGED,"Failed to add any new tags!");
            }

            return Result.ok(true);
        } catch (err) {
          this.logger.error("TagRepository", "deleteTag failed", err);
          return mapRepositoryError(err);
        } finally { res.conn.release(); }
    }
}