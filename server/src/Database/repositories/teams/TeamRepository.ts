import {DbManager} from "../../connection/DbConnectionPool";
import {ILoggerService} from "../../../Domain/services/logger/ILoggerService";
import {ITeamRepository} from "../../../Domain/repositories/teams/ITeamRepository";
import {RowDataPacket, ResultSetHeader} from "mysql2";
import {Team} from "../../../Domain/models/Team";
import {User} from "../../../Domain/models/User";
import {UserRole} from "../../../Domain/enums/UserRole";
import {TeamMemberRole} from "../../../Domain/enums/TeamMemberRole";
import { CreateTeamDto } from "../../../Domain/DTOs/teams/CreateTeamDto";
import { TeamMember } from "../../../Domain/models/TeamMember";
import { TeamDto } from "../../../Domain/DTOs/teams/TeamDto";


export class TeamRepository implements ITeamRepository
{
    public constructor (
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}

    private map(r: RowDataPacket): TeamDto 
    {
        return new TeamDto(r.ID, r.NAME, r.DESCRIPTION, r.IMAGE);
    }

    async findAll(): Promise<TeamDto[]> 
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

    async findById(id: number): Promise<TeamDto> 
    {
        const res = await this.db.getReadConnection();

        if (!res) return new TeamDto();

        try 
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM teams WHERE id = ?`, [id]);
            return rows.length > 0 ? this.map(rows[0]) : new TeamDto();
        } 
        catch (err) 
        {
            this.logger.error("TeamRepository", "findById failed", err);
            return new TeamDto();
        } 
        finally { res.conn.release(); }
    }

    async findByUserId(userId: number): Promise<TeamDto[]>
    {
        const res = await this.db.getReadConnection();

        if (!res) return [];
        
        try 
        {
          const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT t.* FROM teams t JOIN team_members tm ON t.id = tm.team_id WHERE tm.user_id = ?`, [userId]);
          return rows.map((r) => this.map(r));
        } 
        catch (err) 
        {
          this.logger.error("TeamRepository", "findByUserId failed", err);
          return [];
        } 
        finally { res.conn.release(); }
    }

    async create(dto: CreateTeamDto): Promise<Team>
    {
        const res = await this.db.getWriteConnection();

        let imageBuffer: Buffer | null = null;

        if (dto.image) {
            const base64 = dto.image.split(",")[1];
            //da vidim da li se dobro upisuje
            console.log(dto.image.substring(0, 30));
            console.log(base64.substring(0, 20));
            imageBuffer = Buffer.from(base64, "base64");
        }

        if (!res) return new Team();

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO teams (name, description, image) VALUES (?, ?, ?)`, [dto.name, dto.description, imageBuffer]);
          return new Team(result.insertId, dto.name, dto.description, imageBuffer, new Date(),  new Date());
        } 
        catch (err) 
        {
          this.logger.error("TeamRepository", "create failed", err);
          return new Team();
        } 
        finally { res.conn.release(); }
    }

    async update(id: number, fields: Partial<Team>): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try 
        {
          const entries = Object.entries(fields).filter(([, v]) => v !== undefined);
          if(entries.length === 0) return false;
          const setClause = entries.map(([k]) => `${k} = ?`).join(", ");
          const values = entries.map(([, v]) => v);
          const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE teams SET ${setClause} WHERE id = ?`, [...values, id]);
          return result.affectedRows > 0;
        } 
        catch (err) 
        {
          this.logger.error("TeamRepository", "update failed", err);
          return false;
        } 
        finally { res.conn.release(); }
    }

    async delete(teamId: number): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM teams WHERE id = ?`, [teamId]);
          return result.affectedRows > 0;
        }
        catch (err) 
        {
          this.logger.error("TeamRepository", "delete failed", err);
          return false;
        } 
        finally { res.conn.release(); }
    }
} 