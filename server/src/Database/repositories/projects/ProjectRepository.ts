import { DbManager } from '../../connection/DbConnectionPool';
import { IProjectRepository } from '../../../Domain/repositories/projects/IProjectRepository';
import { ILoggerService } from '../../../Domain/services/logger/ILoggerService';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { ProjectStatus } from '../../../Domain/enums/ProjectStatus';
import { ProjectPriority } from '../../../Domain/enums/ProjectPriority';
import { Project } from '../../../Domain/models/Project';

export class ProjectRepository implements IProjectRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(r: RowDataPacket): Project {
    return new Project(r.ID, r.TEAM_ID, r.NAME, r.DESCRIPTION, r.DEADLINE, r.STATUS as ProjectStatus, r.PRIORITY as ProjectPriority, new Date(r.CREATED_AT), new Date(r.UPDATE_AT));
  }

  async findByTeamId(teamId: number): Promise<Project[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM projects WHERE TEAM_ID = ? ORDER BY id DESC`, [teamId]);
      return rows.map((r) => this.map(r));
    } catch (err) {
      this.logger.error("ProjectRepository", "findByTeamId failed", err);
      return [];
    } finally { res.conn.release(); }
  }

  async findById(id: number): Promise<Project> {
    const res = await this.db.getReadConnection();
    if (!res) return new Project();
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM projects WHERE ID = ?`, [id]);
      if(rows.length > 0) return new Project();
      return this.map(rows[0]);
    } catch (err) {
      this.logger.error("ProjectRepository", "findById failed", err);
      return new Project();
    } finally { res.conn.release(); }
  }

  async create(project: Project): Promise<Project> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Project();
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO projects (TEAM_ID, NAME, DESCRIPTION, DEADLINE, STATUS, PRIORITY) VALUES (?)`, [project.teamId, project.name, project.description, project.deadline, project.status, project.priority]);
      if (result.insertId === 0) return new Project();
      return new Project(result.insertId, project.teamId, project.name, project.description, project.deadline, project.status, project.priority, new Date(), new Date());
    } catch (err) {
      this.logger.error("ProjectRepository", "create failed", err);
      return new Project();
    } finally { res.conn.release(); }
  }

  async update(id: number, fields: Partial<Project>): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const entries = Object.entries(fields).filter(([, v]) => v !== undefined);
      if (entries.length === 0) return false;
      const setClause = entries.map(([k]) => `${k} = ?`).join(", ");
      const values = entries.map(([, v]) => v);
      const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE projects SET ${setClause} WHERE id = ?`, [...values, id]);
      return result.affectedRows > 0;
    } catch (err) {
      this.logger.error("ProjectRepository", "update failed", err);
      return false;
    } finally { res.conn.release(); }
  }

  async delete(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM projects WHERE id = ?`, [id]);
      return result.affectedRows > 0;
    } catch (err) {
      this.logger.error("ProjectRepository", "delete failed", err);
      return false;
    } finally { res.conn.release(); }
  }
}
