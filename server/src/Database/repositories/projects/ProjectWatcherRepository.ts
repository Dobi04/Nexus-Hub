import { IProjectWatcherRepository } from "../../../Domain/repositories/projects/IProjectWatcherRepository";
import { DbManager } from '../../connection/DbConnectionPool';
import { ILoggerService } from '../../../Domain/services/logger/ILoggerService';
import { ProjectWatcher } from "../../../Domain/models/ProjectWatcher";
import { ResultSetHeader, RowDataPacket } from "mysql2";

export class ProjectWatcherRepository implements IProjectWatcherRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
      ) {}

    async findByProjectId(projectId: number): Promise<ProjectWatcher[]> {
      const res = await this.db.getReadConnection();
      if (!res) return [];
      try {
        const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM project_watchers WHERE PROJECT_ID = ? ORDER BY id DESC`, [projectId]);
        return rows.map((r) => new ProjectWatcher(projectId, r.USER_ID, r.WATCHING_SINCE));
      } catch (err) {
        this.logger.error("ProjectWatcherRepository", "findById failed", err);
        return [];
      } finally { res.conn.release(); }
    }

    async addWatcher(projectW: ProjectWatcher): Promise<ProjectWatcher> {
        const res = await this.db.getWriteConnection();
        if (!res) return new ProjectWatcher();

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO project_watchers (PROJECT_ID, USER_ID) VALUES (?, ?)`, [projectW.projectId, projectW.userId]);
          return new ProjectWatcher(projectW.projectId, projectW.userId, projectW.username, new Date());
        } catch (err) {
          this.logger.error("ProjectWatcherRepository", "addMember failed", err);
          return new ProjectWatcher();
        } finally { res.conn.release(); }
    }

    async removeWatcher(projectW: ProjectWatcher): Promise<boolean> {
        const res = await this.db.getWriteConnection();
        if (!res) return false;

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM project_watchers WHERE PROJECT_ID = ? AND USER_ID = ?`, [projectW.projectId, projectW.userId]);
          return result.affectedRows > 0;
        } catch (err) {
          this.logger.error("ProjectWatcherRepository", "removeMember failed", err);
          return false;
        } finally { res.conn.release(); }
    }
}