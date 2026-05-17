import { CreateTeamMemberDto } from "../../DTOs/teams/CreateTeamMemberDto";
import { TeamMemberDto } from "../../DTOs/teams/TeamMemberDto";
import { TeamMemberRole } from "../../enums/TeamMemberRole";
import { Result } from "../../types/Result";

export interface ITeamMemberService {
    addTeamMember(dto: CreateTeamMemberDto, userId: number): Promise<Result<TeamMemberDto, "FAILOVER" | "DB_ERROR" | "FORBIDDEN" | "NOT_FOUND" | "ALREADY_MEMBER">>;
    updateMemberRole(memberRole: TeamMemberRole, teamId: number, userId: number, currentUserId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_A_MEMBER" | "FORBIDDEN">>;
    deleteMember(teamId: number, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_A_MEMBER" | "FORBIDDEN">>;
}