import { DbManager } from '../../connection/DbConnectionPool';
import { IProjectRepository } from '../../../Domain/repositories/projects/IProjectRepository';
import { ILoggerService } from '../../../Domain/services/logger/ILoggerService';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { ProjectStatus } from '../../../Domain/enums/ProjectStatus';
import { ProjectPriority } from '../../../Domain/enums/ProjectPriority';
import { Project } from '../../../Domain/models/Project';
import { Result } from '../../../Domain/types/Result';
import { RepositoryError } from '../../../Domain/enums/RepositoryError';
import { mapRepositoryError } from '../../../Domain/types/ResultError';

const UPDATABLE_COLUMNS = ["name", "description", "deadline", "status", "priority"] as const;

export class ProjectRepository implements IProjectRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(r: RowDataPacket): Project {
    return new Project(r.ID, r.TEAM_ID, r.NAME, r.DESCRIPTION, r.DEADLINE, r.STATUS as ProjectStatus, r.PRIORITY as ProjectPriority, new Date(r.CREATED_AT), new Date(r.UPDATE_AT));
  }

  async findByTeamId(teamId: number): Promise<Result<Project[]>> {
    const res = await this.db.getReadConnection();
    if (!res.success) 
      return Result.err(RepositoryError.DB_ERROR);

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM projects WHERE TEAM_ID = ? ORDER BY id DESC`, [teamId]);
      return Result.ok(rows.map((r) => this.map(r)))
    } catch (err) {
      this.logger.error("ProjectRepository", "findByTeamId failed", err);
      return mapRepositoryError(err);
    } finally { res.conn.release(); }
  }

  async findById(id: number): Promise<Result<Project>> {
    const res = await this.db.getReadConnection();
    if (!res.success) 
      return Result.err(RepositoryError.DB_ERROR);

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM projects WHERE ID = ?`, [id]);
      if(rows.length === 0) return Result.err(RepositoryError.NOT_FOUND, "Failed to find any projects!");
      return Result.ok(this.map(rows[0]));
    } catch (err) {
      this.logger.error("ProjectRepository", "findById failed", err);
      return mapRepositoryError(err);
    } finally { res.conn.release(); }
  }

  async findAllProjects(): Promise<Result<Project[]>> {
    const res = await this.db.getReadConnection();
    if (!res.success) 
      return Result.err(RepositoryError.DB_ERROR);

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM projects`);
      return Result.ok(rows.map((r) => this.map(r)))
    } catch (err) {
      this.logger.error("ProjectRepository", "findAll failed", err);
      return mapRepositoryError(err);
    } finally { res.conn.release(); }
  }

  async create(project: Project): Promise<Result<Project>> {
    const res = await this.db.getWriteConnection();
    if (!res.success){
      if(this.db.isSystemPromoting()) {
        return Result.err(RepositoryError.FAILOVER, "Cannot create any projects right now!");
      }
      return Result.err(RepositoryError.DB_ERROR);
    }
    
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO projects (TEAM_ID, NAME, DESCRIPTION, DEADLINE, STATUS, PRIORITY) VALUES (?,?,?,?,?,?)`, [project.teamId, project.name, project.description, project.deadline, project.status, project.priority]);
      if (result.insertId === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to add new project!");
      return Result.ok(new Project(result.insertId, project.teamId, project.name, project.description, project.deadline, project.status, project.priority, new Date(), new Date()))
    } catch (err) {
      this.logger.error("ProjectRepository", "create failed", err);
      return mapRepositoryError(err);
    } finally { res.conn.release(); }
  }

  async update(id: number, fields: Partial<Project>): Promise<Result<boolean>> {
    const res = await this.db.getWriteConnection();
    if (!res.success) {
      if(this.db.isSystemPromoting()) {
        return Result.err(RepositoryError.FAILOVER, "Cannot update projects right now!");
      }
      return Result.err(RepositoryError.DB_ERROR);
    }

    try {
      // Column names go into the SQL text, so only known ones are allowed.
      const entries = UPDATABLE_COLUMNS
        .flatMap((column) => {
          const value = fields[column];
          return value === undefined ? [] : [[column, value] as const];
        });
      if (entries.length === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to find any projects!");

      const setClause = entries.map(([k]) => `${k} = ?`).join(", ");
      const values = entries.map(([, v]) => v);
      const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE projects SET ${setClause} WHERE id = ?`, [...values, id]);
      if (result.affectedRows === 0) return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to update any projects!");
      return Result.ok(true);
    } catch (err) {
      this.logger.error("ProjectRepository", "update failed", err);
      return mapRepositoryError(err);
    } finally { res.conn.release(); }
  }

  async delete(id: number): Promise<Result<boolean>> {
    const res = await this.db.getWriteConnection();
    if (!res.success) {
      if(this.db.isSystemPromoting()) {
        return Result.err(RepositoryError.FAILOVER);
      }
      return Result.err(RepositoryError.DB_ERROR);
    }

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM projects WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to delete any projects!");
      }
      return Result.ok(true);
    } catch (err) {
      this.logger.error("ProjectRepository", "delete failed", err);
      return mapRepositoryError(err);
    } finally { res.conn.release(); }
  }
}
