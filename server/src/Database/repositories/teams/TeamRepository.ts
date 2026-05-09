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


export class TeamRepository implements ITeamRepository
{
    public constructor (
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
    ) {}

    private map(r: RowDataPacket): Team 
    {
        return new Team(r.ID, r.NAME, r.DESCRIPTION, r.IMAGE, r.CREATED_AT, r.UPDATED_AT);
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

    //BITNO: dodati repo za članove tima, ovde bi se u tom slučaju vraćali samo timovi
    async findById(id: number): Promise<{team: Team, members: TeamMember[]}> 
    {
        const res = await this.db.getReadConnection();

        if (!res) return { team: new Team(), members: [] };

        try 
        {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM teams WHERE id = ?`, [id]);
            const team = rows.length > 0 ? this.map(rows[0]) : new Team();

            const [memberRows] = await res.conn.execute<RowDataPacket[]>('SELECT * FROM team_members WHERE team_id = ?', [id]);
            const members: TeamMember[] = memberRows.map((r) => new TeamMember(r.TEAM_ID, r.USER_ID, r.ROLE, r.JOINED_AT));

            return { team, members };
        } 
        catch (err) 
        {
            this.logger.error("TeamRepository", "findById failed", err);
            return { team: new Team(), members: [] };
        } 
        finally { res.conn.release(); }
    }

    async findByUserId(userId: number): Promise<Team[]>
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

    async create(dto: CreateTeamDto, userId: number): Promise<Team>
    {
        const res = await this.db.getWriteConnection();

        if (!res) return new Team();

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO teams (name, description, image) VALUES (?, ?, ?)`, [dto.name, dto.description, dto.image]);
          await res.conn.execute<ResultSetHeader>(`INSERT INTO team_members (team_id, user_id, role) VALUES (?, ?, ?)`, [result.insertId, userId, TeamMemberRole.OWNER]);
          return new Team(result.insertId, dto.name, dto.description, dto.image, new Date(),  new Date());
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

    async addMember(teamId: number, userId: number): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO team_members (team_id, user_id) VALUES (?, ?)`, [teamId, userId]);
          return result.affectedRows > 0;
        } 
        catch (err) 
        {
          this.logger.error("TeamRepository", "addMember failed", err);
          return false;
        } 
        finally { res.conn.release(); }
    }

    async updateMemberRole(userRole: UserRole, userId: number, teamId: number): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE team_members SET role = ? WHERE user_id = ? AND team_id = ?`, [userRole, userId, teamId]);
          return result.affectedRows > 0;
        }
        catch (err)         
        {
          this.logger.error("TeamRepository", "updateMemberRole failed", err);
          return false;
        }   
        finally { res.conn.release(); }
    }

    async deleteMember(userId: number, teamId: number): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();

        if (!res) return false;     

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM team_members WHERE user_id = ? AND team_id = ?`, [userId, teamId]);
          return result.affectedRows > 0;
        }
        catch (err)
        {
          this.logger.error("TeamRepository", "deleteMember failed", err);
          return false;
        }
        finally { res.conn.release(); }
    }
} 