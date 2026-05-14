import { CreateTeamMemberDto } from "../../DTOs/teams/CreateTeamMemberDto";
import { TeamMemberDto } from "../../DTOs/teams/TeamMemberDto";
import { TeamMemberRole } from "../../enums/TeamMemberRole";

export interface ITeamMemberService {
    addTeamMember(dto: CreateTeamMemberDto, userId: number): Promise<TeamMemberDto>;
    updateMemberRole(memberRole: TeamMemberRole, teamId: number, userId: number): Promise<boolean>;
    deleteMember(teamId: number, userId: number): Promise<boolean>;
}