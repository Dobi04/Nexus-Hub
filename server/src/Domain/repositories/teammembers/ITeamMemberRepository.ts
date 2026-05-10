import { TeamMemberDto } from "../../DTOs/teamMembers/TeamMemberDto";
import { TeamMemberRole } from "../../enums/TeamMemberRole";

export interface ITeamMemberRepository {
    findById(teamId: number): Promise<TeamMemberDto[] | null>;
    addMember(teamId: number, userId: number): Promise<boolean>;
    updateMemberRole(memberRole: TeamMemberRole, userId: number, teamId: number): Promise<boolean>;
    deleteMember(userId: number, teamId: number): Promise<boolean>;
}