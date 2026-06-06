import {DbManager} from "../../connection/DbConnectionPool";
import {ILoggerService} from "../../../Domain/services/logger/ILoggerService";
import {ITeamRepository} from "../../../Domain/repositories/teams/ITeamRepository";
import {RowDataPacket, ResultSetHeader} from "mysql2";
import { Team } from "../../../Domain/models/Team";
import { Result } from "../../../Domain/types/Result";
import { RepositoryError } from '../../../Domain/enums/RepositoryError';
import { mapRepositoryError } from '../../../Domain/types/ResultError'; 

export class TeamRepository implements ITeamRepository
{
    public constructor (
      private readonly db: DbManager,
      private readonly logger: ILoggerService,
    ) {}

    private map(r: RowDataPacket): Team
    {
      return new Team(r.ID, r.NAME, r.DESCRIPTION, r.IMAGE);
    }

    async findAll(): Promise<Result<Team[]>> 
    {
      const res = await this.db.getReadConnection();
      if (!res.success) 
        return Result.err(RepositoryError.DB_ERROR);

      try 
      {
        const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM teams ORDER BY id ASC`);
        return Result.ok(rows.map((r) => this.map(r)));
      } 
      catch (err) 
      {
        this.logger.error("TeamRepository", "findAll failed", err);
        return mapRepositoryError(err);
      } 
      finally { res.conn.release(); }
    }

    async findById(id: number): Promise<Result<Team>> 
    {
      const res = await this.db.getReadConnection();
      if (!res.success)
        return Result.err(RepositoryError.DB_ERROR);

      try 
      {
          const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM teams WHERE id = ?`, [id]);
          return rows.length > 0 ? Result.ok(this.map(rows[0])) : Result.err(RepositoryError.NOT_FOUND, "There are no teams");
      } 
      catch (err) 
      {
          this.logger.error("TeamRepository", "findById failed", err);
          return mapRepositoryError(err);
      } 
      finally { res.conn.release(); }
    }

    async findByUserId(userId: number): Promise<Result<Team[]>>
    {
      const res = await this.db.getReadConnection();
      if (!res.success)
        return Result.err(RepositoryError.DB_ERROR);
      
      try 
      {
        const [memberRows] = await res.conn.execute<RowDataPacket[]>(`SELECT TEAM_ID FROM team_members WHERE USER_ID = ?`, [userId]);
        if(memberRows.length === 0) return Result.err(RepositoryError.NOT_FOUND, "There are no members available!");

        const teamIds = memberRows.map((r) => r.TEAM_ID);
        const placeholders = teamIds.map(() => "?").join(",");
        const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM teams WHERE ID IN (${placeholders})`, teamIds);
        return Result.ok(rows.map((r) => this.map(r)));
      } 
      catch (err) 
      {
        this.logger.error("TeamRepository", "findByUserId failed", err);
        return mapRepositoryError(err);
      } 
      finally { res.conn.release(); }
    }

    async create(team: Team): Promise<Result<Team>>
    {
      const res = await this.db.getWriteConnection();
      if (!res.success) {
        if(this.db.isSystemPromoting()) {
          return Result.err(RepositoryError.FAILOVER, "Cannot write at this time");
        }
        return Result.err(RepositoryError.DB_ERROR);
      }

      try 
      {
        const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO teams (name, description, image) VALUES (?, ?, ?)`, [team.name, team.description, team.image]);
        if(result.insertId) {
          team.id = result.insertId;
          return Result.ok(team);
        }
        return Result.err(RepositoryError.DB_ERROR, "Failed to create new team!");
      } 
      catch (err) 
      {
        this.logger.error("TeamRepository", "create failed", err);
        return mapRepositoryError(err);
      } 
      finally { res.conn.release(); }
    }

    async update(id: number, fields: Partial<Team>): Promise<Result<boolean>>
    {
      const res = await this.db.getWriteConnection();
      if (!res.success) {
        if(this.db.isSystemPromoting()) {
          return Result.err(RepositoryError.FAILOVER, "Cannot update teams at this time!");
        }
        return Result.err(RepositoryError.DB_ERROR);
      }

      try 
      {
        const entries = Object.entries(fields).filter(([, v]) => v !== undefined);
        if(entries.length === 0) {
          return Result.err(RepositoryError.NOTHING_CHANGED, "No teams available to be updated!");
        }
        const setClause = entries.map(([k]) => `${k} = ?`).join(", ");
        const values = entries.map(([, v]) => v);
        const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE teams SET ${setClause} WHERE id = ?`, [...values, id]);
        
        if(result.affectedRows === 0) {
          return Result.err(RepositoryError.NOTHING_CHANGED, "No teams updated!");
        }

        return Result.ok(true);
      } 
      catch (err) 
      {
        this.logger.error("TeamRepository", "update failed", err);
        return mapRepositoryError(err);
      } 
      finally { res.conn.release(); }
    }

    async delete(teamId: number): Promise<Result<boolean>>
    {
      const res = await this.db.getWriteConnection();
      if (!res.success) {
        if(this.db.isSystemPromoting()) {
          return Result.err(RepositoryError.FAILOVER, "Cannot delete teams at this time!");
        }
        return Result.err(RepositoryError.DB_ERROR);
      }

      try 
      {
        const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM teams WHERE id = ?`, [teamId]);
        if(result.affectedRows === 0) {
          return Result.err(RepositoryError.NOTHING_CHANGED, "Failed to delete any team!");
        }

        return Result.ok(true);
      }
      catch (err) 
      {
        this.logger.error("TeamRepository", "delete failed", err);
        return mapRepositoryError(err);
      } 
      finally { res.conn.release(); }
    }
} 