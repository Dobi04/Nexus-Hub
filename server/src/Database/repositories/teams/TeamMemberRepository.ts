import { ITeamMemberRepository } from "../../../Domain/repositories/teams/ITeamMemberRepository";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { RowDataPacket } from "mysql2";
import { TeamMemberRole } from "../../../Domain/enums/TeamMemberRole";
import { ResultSetHeader } from "mysql2";
import { TeamMember } from "../../../Domain/models/TeamMember";

export class TeamMemberRepository implements ITeamMemberRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
      ) {}

    private map(r: RowDataPacket): TeamMember {
        return new TeamMember(r.USER_ID, r.TEAM_ID, r.ROLE as TeamMemberRole, r.USERNAME, r.EMAIL, new Date(r.JOINED_AT));
    }

    async findByTeamId(teamId: number): Promise<TeamMember[]>{
        const res = await this.db.getReadConnection();
        if(!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM team_members WHERE TEAM_ID = ?`, [teamId]);
            const members: TeamMember[] = rows.map((r) => this.map(r));
            return members;
        } catch (err) {
            this.logger.error("TeamMemberRepository", "findByTeamId failed", err);
            return [];
        } finally { res.conn.release(); }
    }

    async addMember(member: TeamMember): Promise<TeamMember> {
        const res = await this.db.getWriteConnection();
        if (!res) return new TeamMember();

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO team_members (TEAM_ID, USER_ID, ROLE, USERNAME, EMAIL) VALUES (?, ?, ?, ?, ?)`, [member.teamId, member.userId, member.role, member.username, member.email]);
          return new TeamMember(member.teamId, member.userId, member.role, member.username, member.email, new Date());
        } catch (err) {
          this.logger.error("TeamMemberRepository", "addMember failed", err);
          return new TeamMember();
        } finally { res.conn.release(); }
    }

    async updateMemberRole(memberRole: TeamMemberRole, userId: number, teamId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();
        if (!res) return false;
    
        try {
            const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE team_members SET role = ? WHERE USER_ID = ? AND TEAM_ID = ?`, [memberRole, userId, teamId]);
            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TeamMemberRepository", "updateMemberRole failed", err);
            return false;
        } finally { res.conn.release(); }
    }

    async deleteMember(userId: number, teamId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();
        if (!res) return false;     

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM team_members WHERE USER_ID = ? AND TEAM_ID = ?`, [userId, teamId]);
          return result.affectedRows > 0;
        } catch (err) {
          this.logger.error("TeamMemberRepository", "deleteMember failed", err);
          return false;
        } finally { res.conn.release(); }
    }
}