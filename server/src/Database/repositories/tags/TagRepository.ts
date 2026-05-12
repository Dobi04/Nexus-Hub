import { ResultSetHeader, RowDataPacket } from "mysql2";
import { ITagRepository } from "../../../Domain/repositories/tags/ITagRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { Tag } from "../../../Domain/models/Tag";

export class TagRepository implements ITagRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}

    private map(r: RowDataPacket): Tag {
        return new Tag(r.ID, r.NAME, r.CREATED_AT);
    }

    async getAll(): Promise<Tag[]> {
        const res = await this.db.getWriteConnection();
        if (!res) return [];

        try {
            const [result] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM tags`);
            return result.map((r) => this.map(r)); 
        } catch(err) {
            this.logger.error("TagRepository", "getAll failed", err);
            return [];
        } finally { res.conn.release(); }
    }

    async addTag(tag: Tag): Promise<Tag> {
        const res = await this.db.getWriteConnection();
        if (!res) return new Tag();

        try {
            const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO tags (NAME) VALUES ?`, [tag.name]);
            if(result.insertId === 0) return new Tag();
            return new Tag(result.insertId, tag.name, new Date());
        } catch(err) {
            this.logger.error("TagRepository", "addTag failed", err);
            return new Tag();
        } finally { res.conn.release(); }
    }

    async deleteTag(id: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();
        if (!res) return false;

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM tags WHERE ID = ?`, [id]);
          return result.affectedRows > 0;
        } catch (err) {
          this.logger.error("TagRepository", "deleteTag failed", err);
          return false;
        } finally { res.conn.release(); }
    }
}