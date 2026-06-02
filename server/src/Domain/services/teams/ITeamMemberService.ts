import { CreateTeamMemberDto } from "../../DTOs/teams/CreateTeamMemberDto";
import { TeamMemberDto } from "../../DTOs/teams/TeamMemberDto";
import { TeamMemberRole } from "../../enums/TeamMemberRole";
import { Result } from "../../types/Result";

export interface ITeamMemberService {
    addTeamMember(dto: CreateTeamMemberDto, userId: number): Promise<Result<TeamMemberDto>>;
    updateMemberRole(memberRole: TeamMemberRole, teamId: number, userId: number, currentUserId: number): Promise<Result<boolean>>;
    deleteMember(teamId: number, userId: number): Promise<Result<boolean>>;
}