import { ITeamMemberRepository } from "../../../Domain/repositories/teammembers/ITeamMemberRepository";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { RowDataPacket } from "mysql2";
import { TeamMemberDto } from "../../../Domain/DTOs/teamMembers/TeamMemberDto";
import { TeamMemberRole } from "../../../Domain/enums/TeamMemberRole";
import { ResultSetHeader } from "mysql2";
import { CreateTeamMemberDto } from "../../../Domain/DTOs/teamMembers/CreateTeamMemberDto";

export class TeamMemberRepository implements ITeamMemberRepository {
    public constructor(
        private readonly db: DbManager,
        private readonly logger: ILoggerService,
      ) {}

    private map(r: RowDataPacket): TeamMemberDto {
        return new TeamMemberDto(r.USER_ID, r.TEAM_ID, r.ROLE as TeamMemberRole, new Date(r.JOINED_AT));
    }

    async findByUserId(userId: number): Promise<TeamMemberDto> {
        const res = await this.db.getReadConnection();
        if(!res) return new TeamMemberDto();

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM users WHERE ID = ?`, [userId]);
            return this.map(rows[0]);
        } catch (err) {
            this.logger.error("TeamMemberRepository", "findById failed", err);
            return [];
        } finally { res.conn.release(); }
    }

    async findByTeamId(teamId: number): Promise<TeamMemberDto[]>{
        const res = await this.db.getReadConnection();
        if(!res) return [];

        try {
            const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM team_members WHERE ID = ?`, [teamId]);
            const members: TeamMemberDto[] = rows.map((r) => this.map(r));
            return members;
        } catch (err) {
            this.logger.error("TeamMemberRepository", "findById failed", err);
            return [];
        } finally { res.conn.release(); }
    }

    async addMember(memberDto: CreateTeamMemberDto): Promise<boolean> {
        const res = await this.db.getWriteConnection();
        if (!res) return false;

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO team_members (TEAM_ID, USER_ID, ROLE) VALUES (?, ?, ?)`, [memberDto.teamId, memberDto.userId, memberDto.role]);
          return result.affectedRows > 0;
        } catch (err) {
          this.logger.error("TeamRepository", "addMember failed", err);
          return false;
        } finally { res.conn.release(); }
    }

    async updateMemberRole(memberRole: TeamMemberRole, userId: number, teamId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();
        if (!res) return false;
    
        try {
            const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE team_members SET role = ? WHERE user_id = ? AND team_id = ?`, [memberRole, userId, teamId]);
            return result.affectedRows > 0;
        } catch (err) {
            this.logger.error("TeamRepository", "updateMemberRole failed", err);
            return false;
        } finally { res.conn.release(); }
    }

    async deleteMember(userId: number, teamId: number): Promise<boolean> {
        const res = await this.db.getWriteConnection();
        if (!res) return false;     

        try {
          const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM team_members WHERE user_id = ? AND team_id = ?`, [userId, teamId]);
          return result.affectedRows > 0;
        } catch (err) {
          this.logger.error("TeamRepository", "deleteMember failed", err);
          return false;
        } finally { res.conn.release(); }
    }
}