import { CreateTeamMemberDto } from "../../DTOs/teamMembers/CreateTeamMemberDto";
import { TeamMemberRole } from "../../enums/TeamMemberRole";

export interface ITeamMemberService {
    addTeamMember(dto: CreateTeamMemberDto, userId: number): Promise<boolean>;
    updateMemberRole(memberRole: TeamMemberRole, teamId: number, userId: number): Promise<boolean>;
    deleteMember(teamId: number, userId: number): Promise<boolean>;
}