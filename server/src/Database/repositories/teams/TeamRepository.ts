import {DbManager} from "../../connection/DbConnectionPool";
import {ILoggerService} from "../../../Domain/services/logger/ILoggerService";
import {ITeamRepository} from "../../../Domain/repositories/teams/ITeamRepository";
import {RowDataPacket, ResultSetHeader} from "mysql2";
import {Team} from "../../../Domain/models/Team";
import {User} from "../../../Domain/models/User";
import {UserRole} from "../../../Domain/enums/UserRole";


export class TeamRepository implements ITeamRepository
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

    async create(name: string): Promise<Team>
    {
        const res = await this.db.getWriteConnection();

        if (!res) return new Team(0, "", new Date());

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO teams (name) VALUES (?, ?)`, [name]);
          return new Team(result.insertId, name, new Date());
        } 
        catch (err) 
        {
          this.logger.error("TeamRepository", "create failed", err);
          return new Team(0, "", new Date());
        } 
        finally { res.conn.release(); }
    }

    async update(newName: string, teamId: number): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try 
        {
          const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE teams SET name = ? WHERE id = ?`, [newName, teamId]);
          return result.affectedRows > 0;
        } 
        catch (err) 
        {
          this.logger.error("TeamRepository", "update failed", err);
          return false;
        } 
        finally { res.conn.release(); }
    }

    async  delete(teamId: number): Promise<boolean>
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

    async updateMemberRole(userRole: UserRole): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();

        if (!res) return false;

        try 
        {
          //const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE team_members SET role = ? WHERE user_id = ? AND team_id = ?`, [userRole.role, userRole.userId, userRole.teamId]);
          //return result.affectedRows > 0;
          return true; // OVO OBRISATI NAKON STO SE PRVA DVA REDA OTKOMENTARISU
        }
        catch (err)         
        {
          this.logger.error("TeamRepository", "updateMemberRole failed", err);
          return false;
        }   
        finally { res.conn.release(); }
    }

    async deleteMember(): Promise<boolean>
    {
        const res = await this.db.getWriteConnection();

        if (!res) return false;     

        try 
        {
          //const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM team_members WHERE user_id = ? AND team_id = ?`, [userId, teamId]);
          //return result.affectedRows > 0;
          return true; // OVO OBRISATI NAKON STO SE PRVA DVA REDA OTKOMENTARISU
        }
        catch (err)
        {
          this.logger.error("TeamRepository", "deleteMember failed", err);
          return false;
        }
        finally { res.conn.release(); }
    }
} 