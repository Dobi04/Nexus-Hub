import { IProjectWatcherRepository } from "../../../Domain/repositories/projects/IProjectWatcherRepository";
import { DbManager } from '../../connection/DbConnectionPool';
import { ILoggerService } from '../../../Domain/services/logger/ILoggerService';
import { ProjectWatcher } from "../../../Domain/models/ProjectWatcher";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { Result } from "../../../Domain/types/Result";
import { RepositoryError } from "../../../Domain/enums/RepositoryError";
import { mapRepositoryError } from "../../../Domain/types/ResultError";

export class ProjectWatcherRepository implements IProjectWatcherRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
      ) {}

    async findByProjectId(projectId: number): Promise<Result<ProjectWatcher[]>> {
      const res = await this.db.getReadConnection();
      if (!res.success)
        return Result.err(RepositoryError.DB_ERROR);
      try {
        const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT USER_ID, users.USERNAME, WATCHING_SINCE FROM project_watchers INNER JOIN users ON users.ID = project_watchers.USER_ID WHERE PROJECT_ID = ? ORDER BY PROJECT_ID DESC`, [projectId]);
        return Result.ok(rows.map((r) => new ProjectWatcher(projectId, r.USER_ID, r.USERNAME, r.WATCHING_SINCE)));
      } catch (err) {
        this.logger.error("ProjectWatcherRepository", "findById failed", err);
        return mapRepositoryError(err);
      } finally { res.conn.release(); }
    }

    async addWatcher(projectW: ProjectWatcher): Promise<Result<ProjectWatcher>> {
        const res = await this.db.getWriteConnection();
        if (!res.success) {
          if(this.db.isSystemPromoting()) {
            return Result.err(RepositoryError.FAILOVER, "Cannot add new watchers to projects");
          }
          return Result.err(RepositoryError.DB_ERROR);
        }

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO project_watchers (PROJECT_ID, USER_ID) VALUES (?, ?)`, [projectW.projectId, projectW.userId]);
          if (result.affectedRows === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to add any new watchers");
          return Result.ok(new ProjectWatcher(projectW.projectId, projectW.userId, projectW.username, new Date()));
        } catch (err) {
          this.logger.error("ProjectWatcherRepository", "addMember failed", err);
          return mapRepositoryError(err);
        } finally { res.conn.release(); }
    }

    async removeWatcher(projectW: ProjectWatcher): Promise<Result<boolean>> {
        const res = await this.db.getWriteConnection();
        if (!res.success) {
          if(this.db.isSystemPromoting()) {
            return Result.err(RepositoryError.FAILOVER, "Cannot remove project watchers right now!");
          }
          return Result.err(RepositoryError.DB_ERROR);
        }

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM project_watchers WHERE PROJECT_ID = ? AND USER_ID = ?`, [projectW.projectId, projectW.userId]);
          if(result.affectedRows === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to remove any watchers");
          return Result.ok(true);
        } catch (err) {
          this.logger.error("ProjectWatcherRepository", "removeMember failed", err);
          return mapRepositoryError(err);
        } finally { res.conn.release(); }
    }
}