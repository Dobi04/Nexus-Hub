import { ResultSetHeader, RowDataPacket } from "mysql2";
import { ProjectTag } from "../../../Domain/models/ProjectTag";
import { IProjectTagRepository } from "../../../Domain/repositories/projects/IProjectTagRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";
import { Result } from "../../../Domain/types/Result";
import { RepositoryError } from "../../../Domain/enums/RepositoryError";
import { mapRepositoryError } from "../../../Domain/types/ResultError";

export class ProjectTagRepository implements IProjectTagRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}

    async findByProjectId(projectId: number): Promise<Result<ProjectTag[]>> {
      const res = await this.db.getReadConnection();
      if (!res.success) 
        return Result.err(RepositoryError.DB_ERROR);
      try {
        const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT TAG_ID, NAME FROM project_tags inner join tags on tags.id = project_tags.tag_id WHERE PROJECT_ID = ? ORDER BY TAG_ID DESC`, [projectId]);
        if(rows.length < 0) return Result.err(RepositoryError.NOT_FOUND, "Failed to find any project tags!");
        return Result.ok(rows.map((r) => new ProjectTag(projectId, r.TAG_ID, r.NAME, r.ADDED_AT)))
      } catch (err) {
        this.logger.error("ProjectTagRepository", "findByTeamId failed", err);
        return mapRepositoryError(err);
      } finally { res.conn.release(); }
    }

    async addTag(tag: ProjectTag): Promise<Result<ProjectTag>> {
      const res = await this.db.getWriteConnection();
      if (!res.success){
        if(this.db.isSystemPromoting()) {
          return Result.err(RepositoryError.FAILOVER, "Cannot add project tags at this time!");
        }
        return Result.err(RepositoryError.DB_ERROR);
      }

      try {
        const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO project_tags (PROJECT_ID, TAG_ID) VALUES (?, ?)`, [tag.projectId, tag.tagId]);
        if(result.affectedRows === 0) 
          return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to add any tags!");
        return Result.ok(tag);
      } catch (err) {
        this.logger.error("ProjectTagRepository", "addTag failed", err);
        return mapRepositoryError(err);
      } finally { res.conn.release(); }
    }

    async removeTag(projectId: number, tagId: number): Promise<Result<boolean>> {
      const res = await this.db.getWriteConnection();
      if (!res.success){
        if(this.db.isSystemPromoting()) {
          return Result.err(RepositoryError.FAILOVER, "Cannot remove any project tags right now!");
        }
        return Result.err(RepositoryError.DB_ERROR);
      }    

      try {
        const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM project_tags WHERE PROJECT_ID = ? AND TAG_ID = ?`, [projectId, tagId]);
        if(result.affectedRows === 0) return Result.err(RepositoryError.NOTHING_CHANGED,"Failed to remove any project tags!");
        return Result.ok(true);
      } catch (err) {
        this.logger.error("ProjectTagRepository", "removeTag failed", err);
        return mapRepositoryError(err);
      } finally { res.conn.release(); }
    }
}