import { DbManager } from '../../connection/DbConnectionPool';
import { IProjectRepository } from '../../../Domain/repositories/projects/IProjectRepository';
import { ILoggerService } from '../../../Domain/services/logger/ILoggerService';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { ProjectStatus } from '../../../Domain/enums/ProjectStatus';
import { ProjectPriority } from '../../../Domain/enums/ProjectPriority';
import { Project } from '../../../Domain/models/Project';
import { Result } from '../../../Domain/types/Result';

export class ProjectRepository implements IProjectRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(r: RowDataPacket): Project {
    return new Project(r.ID, r.TEAM_ID, r.NAME, r.DESCRIPTION, r.DEADLINE, r.STATUS as ProjectStatus, r.PRIORITY as ProjectPriority, new Date(r.CREATED_AT), new Date(r.UPDATE_AT));
  }

  async findByTeamId(teamId: number): Promise<Result<Project[], "DB_ERROR">> {
    const res = await this.db.getReadConnection();
    if (!res.success) return { success: false, error: "DB_ERROR" };

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM projects WHERE TEAM_ID = ? ORDER BY id DESC`, [teamId]);
      return { success: true, value: rows.map((r) => this.map(r)) };
    } catch (err) {
      this.logger.error("ProjectRepository", "findByTeamId failed", err);
      return { success: false, error: "DB_ERROR" };
    } finally { res.conn.release(); }
  }

  async findById(id: number): Promise<Result<Project, "DB_ERROR" | "NOT_FOUND">> {
    const res = await this.db.getReadConnection();
    if (!res.success) return { success: false, error: "DB_ERROR" };

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM projects WHERE ID = ?`, [id]);
      if(rows.length === 0) return { success: false, error: "NOT_FOUND" };;
      return { success: true, value: this.map(rows[0])}
    } catch (err) {
      this.logger.error("ProjectRepository", "findById failed", err);
      return { success: false, error: "DB_ERROR" };
    } finally { res.conn.release(); }
  }

  async findAllProjects(): Promise<Result<Project[], "DB_ERROR">> {
    const res = await this.db.getReadConnection();
    if (!res.success) return { success: false, error: "DB_ERROR" };

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM projects`);
      return { success: true, value: rows.map((r) => this.map(r)) };
    } catch (err) {
      this.logger.error("ProjectRepository", "findAll failed", err);
      return { success: false, error: "DB_ERROR" };
    } finally { res.conn.release(); }
  }

  async create(project: Project): Promise<Result<Project, "FAILOVER" | "DB_ERROR">> {
    const res = await this.db.getWriteConnection();
    if (!res.success){
      if(this.db.isSystemPromoting()) {
        return { success: false, error: "FAILOVER" };
      }
      return { success: false, error: "DB_ERROR" };
    }
    console.log(project);
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO projects (TEAM_ID, NAME, DESCRIPTION, DEADLINE, STATUS, PRIORITY) VALUES (?,?,?,?,?,?)`, [project.teamId, project.name, project.description, project.deadline, project.status, project.priority]);
      if (result.insertId === 0) return { success: false, error: "DB_ERROR" }
      return {success: true, value: new Project(result.insertId, project.teamId, project.name, project.description, project.deadline, project.status, project.priority, new Date(), new Date())};
    } catch (err) {
      this.logger.error("ProjectRepository", "create failed", err);
      return { success: false, error: "DB_ERROR" };
    } finally { res.conn.release(); }
  }

  async update(id: number, fields: Partial<Project>): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOTHING_CHANGED">> {
    const res = await this.db.getWriteConnection();
    if (!res.success) {
      if(this.db.isSystemPromoting()) {
        return { success: false, error: "FAILOVER" };
      }
      return { success: false, error: "DB_ERROR" };
    }

    try {
      const entries = Object.entries(fields).filter(
        ([k, v]) =>
          v !== undefined &&
          k !== "id" &&
          k !== "teamId"
      );
      if (entries.length === 0) return { success: false, error: "NOTHING_CHANGED" };

      const setClause = entries.map(([k]) => `${k} = ?`).join(", ");
      const values = entries.map(([, v]) => v);
      const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE projects SET ${setClause} WHERE id = ?`, [...values, id]);
      if (result.affectedRows === 0) return { success: false, error: "NOTHING_CHANGED" };
      return { success: true, value: true }
    } catch (err) {
      this.logger.error("ProjectRepository", "update failed", err);
      return { success: false, error: "DB_ERROR" };
    } finally { res.conn.release(); }
  }

  async delete(id: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">> {
    const res = await this.db.getWriteConnection();
    if (!res.success) {
      if(this.db.isSystemPromoting()) {
        return { success: false, error: "FAILOVER" };
      }
      return { success: false, error: "DB_ERROR" };
    }

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM projects WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        return { success: false, error: "DB_ERROR" };
      }
      return { success: true, value: true }
    } catch (err) {
      this.logger.error("ProjectRepository", "delete failed", err);
      return { success: false, error: "DB_ERROR" };
    } finally { res.conn.release(); }
  }
}
