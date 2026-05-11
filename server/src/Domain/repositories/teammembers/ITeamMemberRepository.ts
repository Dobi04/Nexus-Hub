import { TeamMember } from "../../models/TeamMember";
import { TeamMemberRole } from "../../enums/TeamMemberRole";
import { CreateTeamMemberDto } from "../../DTOs/teamMembers/CreateTeamMemberDto";

export interface ITeamMemberRepository {
    findByTeamId(teamId: number): Promise<TeamMember[]>;
    addMember(member: CreateTeamMemberDto): Promise<boolean>;
    updateMemberRole(memberRole: TeamMemberRole, userId: number, teamId: number): Promise<boolean>;
    deleteMember(userId: number, teamId: number): Promise<boolean>;
}