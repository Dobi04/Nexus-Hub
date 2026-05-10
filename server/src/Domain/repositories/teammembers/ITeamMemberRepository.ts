import { TeamMemberDto } from "../../DTOs/teamMembers/TeamMemberDto";
import { TeamMemberRole } from "../../enums/TeamMemberRole";
import { CreateTeamMemberDto } from "../../DTOs/teamMembers/CreateTeamMemberDto";

export interface ITeamMemberRepository {
    findByTeamId(teamId: number): Promise<TeamMemberDto[]>;
    addMember(memberDto: CreateTeamMemberDto): Promise<boolean>;
    updateMemberRole(memberRole: TeamMemberRole, userId: number, teamId: number): Promise<boolean>;
    deleteMember(userId: number, teamId: number): Promise<boolean>;
}