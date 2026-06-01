import { ITeamMemberRepository } from "../../../Domain/repositories/teams/ITeamMemberRepository";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { RowDataPacket } from "mysql2";
import { TeamMemberRole } from "../../../Domain/enums/TeamMemberRole";
import { ResultSetHeader } from "mysql2";
import { TeamMember } from "../../../Domain/models/TeamMember";
import { Result } from "../../../Domain/types/Result";

export class TeamMemberRepository implements ITeamMemberRepository {
    public constructor(
      private readonly db: DbManager,
      private readonly logger: ILoggerService,
    ) {}

    private map(r: RowDataPacket): TeamMember {
      return new TeamMember(r.TEAM_ID, r.USER_ID, r.ROLE as TeamMemberRole, r.USERNAME, r.EMAIL, new Date(r.JOINED_AT));
    }

    async findByTeamId(teamId: number): Promise<Result<TeamMember[], "DB_ERROR">>{
      const res = await this.db.getReadConnection();
      if(!res.success) return {success: false, error: "DB_ERROR"};

      try {
          const [rows] = await res.conn.execute<RowDataPacket[]>(`SELECT * FROM team_members WHERE TEAM_ID = ?`, [teamId]);
          const members: TeamMember[] = rows.map((r) => this.map(r));
          return { success: true,  value: members };
      } catch (err) {
          this.logger.error("TeamMemberRepository", "findByTeamId failed", err);
          return {success: false, error: "DB_ERROR"};
      } finally { res.conn.release(); }
    }

    async addMember(member: TeamMember): Promise<Result<TeamMember, "FAILOVER" | "DB_ERROR">> {
      const res = await this.db.getWriteConnection();
      if (!res.success) {
          if(this.db.isSystemPromoting()) {
              return { success: false, error: "FAILOVER" }
          }
          return { success: false, error: "DB_ERROR" }
      }

      try {
        const [result] = await res.conn.execute<ResultSetHeader>(`INSERT INTO team_members (TEAM_ID, USER_ID, ROLE, USERNAME, EMAIL) VALUES (?, ?, ?, ?, ?)`, [member.teamId, member.userId, member.role, member.username, member.email]);
        const newMember = new TeamMember(member.teamId, member.userId, member.role, member.username, member.email, new Date());
        if(result.affectedRows === 0) return { success: false, error: "DB_ERROR" };
        return {success: true, value: newMember}
      } catch (err) {
        this.logger.error("TeamMemberRepository", "addMember failed", err);
        return { success: false, error: "DB_ERROR" };
      } finally { res.conn.release(); }
    }

    async updateMemberRole(memberRole: TeamMemberRole, userId: number, teamId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">> {
      const res = await this.db.getWriteConnection();
      if (!res.success) {
          if(this.db.isSystemPromoting()) {
              return { success: false, error: "FAILOVER" }
          }
          return { success: false, error: "DB_ERROR" }
      }
    
      try {
          const [result] = await res.conn.execute<ResultSetHeader>(`UPDATE team_members SET role = ? WHERE USER_ID = ? AND TEAM_ID = ?`, [memberRole, userId, teamId]);
          if(result.affectedRows === 0) return { success: false, error: "DB_ERROR" };
          return {success: true, value: true}
      } catch (err) {
          this.logger.error("TeamMemberRepository", "updateMemberRole failed", err);
          return { success: false, error: "DB_ERROR" };
      } finally { res.conn.release(); }
    }

    async transferOwnership(teamId: number, newOwnerId: number, oldOwnerId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">> {
      const res = await this.db.getWriteConnection();
      if (!res.success) {
        if (this.db.isSystemPromoting()) return { success: false, error: "FAILOVER" };
        return { success: false, error: "DB_ERROR" };
      }

      try {
        const [transfer] = await res.conn.execute<ResultSetHeader>(`UPDATE team_members SET ROLE = ? WHERE TEAM_ID = ? AND USER_ID = ?`, [TeamMemberRole.OWNER, teamId, newOwnerId]);
        const [ownerToMember] = await res.conn.execute<ResultSetHeader>(`UPDATE team_members SET ROLE = ? WHERE TEAM_ID = ? AND USER_ID = ?`, [TeamMemberRole.MEMBER, teamId, oldOwnerId]);
        if(transfer.affectedRows === 0 || ownerToMember.affectedRows === 0) return { success: false, error: "DB_ERROR" }
        return { success: true, value: true };
      } catch (err) {
        this.logger.error("TeamMemberRepository", "transferOwnership failed", err);
        return { success: false, error: "DB_ERROR" };
      } finally { res.conn.release(); }
    }

    async deleteMember(userId: number, teamId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">> {
      const res = await this.db.getWriteConnection();
      if (!res.success) {
          if(this.db.isSystemPromoting()) {
              return { success: false, error: "FAILOVER" }
          }
          return { success: false, error: "DB_ERROR" }
      }     

      try {
        const [result] = await res.conn.execute<ResultSetHeader>(`DELETE FROM team_members WHERE USER_ID = ? AND TEAM_ID = ?`, [userId, teamId]);
        if(result.affectedRows === 0) return { success: false, error: "DB_ERROR" };
        return {success: true, value: true};
      } catch (err) {
        this.logger.error("TeamMemberRepository", "deleteMember failed", err);
        return { success: false, error: "DB_ERROR" }
      } finally { res.conn.release(); }
    }
}