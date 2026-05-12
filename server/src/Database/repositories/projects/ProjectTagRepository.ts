import { ResultSetHeader } from "mysql2";
import { ProjectTag } from "../../../Domain/models/ProjectTag";
import { IProjectTagRepository } from "../../../Domain/repositories/projects/IProjectTagRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export class ProjectTagRepository implements IProjectTagRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}

    async addTag(tag: ProjectTag): Promise<ProjectTag> {
        const res = await this.db.getWriteConnection();
        if (!res) return new ProjectTag();

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO project_tags (PROJECT_ID, TAG_ID) VALUES (?, ?)`, [tag.projectId, tag.tagId]);
          return new ProjectTag(tag.projectId, tag.tagId, new Date());
        } catch (err) {
          this.logger.error("ProjectTagRepository", "addTag failed", err);
          return new ProjectTag();
        } finally { res.conn.release(); }
    }

    async removeTag(projectId: number, tagId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();
        if (!res) return false;     

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM project_tags WHERE PROJECT_ID = ? AND TAG_ID = ?`, [projectId, tagId]);
          return result.affectedRows > 0;
        } catch (err) {
          this.logger.error("ProjectTagRepository", "removeTag failed", err);
          return false;
        } finally { res.conn.release(); }
    }
}