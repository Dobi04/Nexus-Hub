import { CreateTeamMemberDto } from "../../DTOs/teamMembers/CreateTeamMemberDto";
import { TeamMemberDto } from "../../DTOs/teamMembers/TeamMemberDto";
import { TeamMemberRole } from "../../enums/TeamMemberRole";

export interface ITeamMemberService {
    addTeamMember(dto: CreateTeamMemberDto, userId: number): Promise<boolean>;
    updateMemberRole(memberRole: TeamMemberRole, teamId: number, userId: number): Promise<boolean>;
}