import { TeamMember } from "../../models/TeamMember";
import { TeamMemberRole } from "../../enums/TeamMemberRole";
import { Result } from "../../types/Result";

export interface ITeamMemberRepository {
    findByTeamId(teamId: number): Promise<Result<TeamMember[], "DB_ERROR">>;
    addMember(member: TeamMember): Promise<Result<TeamMember, "FAILOVER" | "DB_ERROR">>;
    updateMemberRole(memberRole: TeamMemberRole, userId: number, teamId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">>;
    transferOwnership(teamId: number, newOwnerId: number, oldOwnerId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">>;
    deleteMember(userId: number, teamId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">>;
}