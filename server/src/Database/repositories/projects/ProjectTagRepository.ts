import { ResultSetHeader, RowDataPacket } from "mysql2";
import { ProjectTag } from "../../../Domain/models/ProjectTag";
import { IProjectTagRepository } from "../../../Domain/repositories/projects/IProjectTagRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { Result } from "../../../Domain/types/Result";

export class ProjectTagRepository implements IProjectTagRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}

    async findByProjectId(projectId: number): Promise<ProjectTag[]> {
      const res = await this.db.getReadConnection();
      if (!res.success) return [];
      try {
        // ovo smo kometarisali sa Petrom valjda moze jedan join ovde, 
        // ako stvarno hoces dodaj funkciju da se tagovi dobijaju po indeksu pa u servisu kad dobijes sve indekse idi foreach i pridruzi i imena onda 
        // ali mislim da je ovako dobro
        const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT TAG_ID, NAME FROM project_tags inner join tags on tags.id = project_tags.tag_id WHERE PROJECT_ID = ? ORDER BY TAG_ID DESC`, [projectId]);
        if(rows.length < 0) return [];
        return rows.map((r) => new ProjectTag(projectId, r.TAG_ID, r.NAME, r.ADDED_AT));
      } catch (err) {
        this.logger.error("ProjectTagRepository", "findByTeamId failed", err);
        return [];
      } finally { res.conn.release(); }
    }

    async addTag(tag: ProjectTag): Promise<Result<ProjectTag, "FAILOVER" | "DB_ERROR">> {
        const res = await this.db.getWriteConnection();
        if (!res.success){
          if(this.db.isSystemPromoting()) {
            return { success: false, error: "FAILOVER" };
          }
          return { success: false, error: "DB_ERROR" };
        }

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO project_tags (PROJECT_ID, TAG_ID) VALUES (?, ?)`, [tag.projectId, tag.tagId]);
          if(result.affectedRows === 0) return { success: false, error: "DB_ERROR" };
          return { success: true, value: tag };
        } catch (err) {
          this.logger.error("ProjectTagRepository", "addTag failed", err);
          return { success: false, error: "DB_ERROR" };
        } finally { res.conn.release(); }
    }

    async removeTag(projectId: number, tagId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">> {
        const res = await this.db.getWriteConnection();
        if (!res.success){
          if(this.db.isSystemPromoting()) {
            return { success: false, error: "FAILOVER" };
          }
          return { success: false, error: "DB_ERROR" };
        }     

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM project_tags WHERE PROJECT_ID = ? AND TAG_ID = ?`, [projectId, tagId]);
          if(result.affectedRows === 0) return { success: false, error: "DB_ERROR" };
          return { success: true, value: true};
        } catch (err) {
          this.logger.error("ProjectTagRepository", "removeTag failed", err);
          return { success: false, error: "DB_ERROR" };
        } finally { res.conn.release(); }
    }
}