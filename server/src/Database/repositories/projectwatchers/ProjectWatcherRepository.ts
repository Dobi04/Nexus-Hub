import { IProjectWatcherRepository } from "../../../Domain/repositories/projectwatchers/IProjectWatcherRepository";
import { DbManager } from '../../connection/DbConnectionPool';
import { ILoggerService } from '../../../Domain/services/logger/ILoggerService';
import { ProjectWatcher } from "../../../Domain/models/ProjectWatcher";
import { ResultSetHeader } from "mysql2";

export class ProjectWatcherRepository implements IProjectWatcherRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
      ) {}

    async addWatcher(projectW: ProjectWatcher): Promise<boolean> {
        const res = await this.db.getWriteConnection();
        if (!res) return false;

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO project_watchers (PROJECT_ID, USER_ID) VALUES (?, ?)`, [projectW.projectId, projectW.userId]);
          return result.affectedRows > 0;
        } catch (err) {
          this.logger.error("ProjectWatcherRepository", "addMember failed", err);
          return false;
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