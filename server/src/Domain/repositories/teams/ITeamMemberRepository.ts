import { TeamMember } from "../../models/TeamMember";
import { TeamMemberRole } from "../../enums/TeamMemberRole";

export interface ITeamMemberRepository {
    findByTeamId(teamId: number): Promise<TeamMember[]>;
    addMember(member: TeamMember): Promise<TeamMember>;
    updateMemberRole(memberRole: TeamMemberRole, userId: number, teamId: number): Promise<boolean>;
    deleteMember(userId: number, teamId: number): Promise<boolean>;
}