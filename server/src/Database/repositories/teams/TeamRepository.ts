import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { ITeamRepository } from "../../../Domain/repositories/teams/ITeamRepository";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import { Team } from "../../../Domain/models/Team";
import { User } from "../../../Domain/models/User";


/* export class TeamRepository implements ITeamRepository
{
    public constructor (
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}

    private map(r: RowDataPacket): Team 
    {
        return new Team(r.ID, r.NAME, r.CREATED_AT);
    }

    async findAll(): Promise<Team[]> 
    {
        const res = await this.db.getReadConnection();
        if (!res) return [];
        try 
        {
          const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM teams ORDER BY id ASC`);
          return rows.map((r) => this.map(r));
        } 
        catch (err) 
        {
          this.logger.error("TeamRepository", "findAll failed", err);
          return [];
        } 
        finally { res.conn.release(); }
    }

    async findById(id: number): Promise<{team: Team, members: User[]}> 
    {
        const res = await this.db.getReadConnection();

        if (!res) return { team: new Team(0, "", new Date()), members: [] };

        try 
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM teams WHERE id = ?`, [id]);
            return { team: rows.length > 0 ? this.map(rows[0]) : new Team(0, "", new Date()), members: [] };
        } 
        catch (err) 
        {
            this.logger.error("TeamRepository", "findById failed", err);
            return { team: new Team(0, "", new Date()), members: [] };
        } 
        finally { res.conn.release(); }
    }
} */