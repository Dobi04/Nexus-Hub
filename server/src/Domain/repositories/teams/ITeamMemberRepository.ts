import { TeamMember } from "../../models/TeamMember";
import { TeamMemberRole } from "../../enums/TeamMemberRole";
import { Result } from "../../types/Result";

export interface ITeamMemberRepository {
    findByTeamId(teamId: number): Promise<Result<TeamMember[]>>;
    addMember(member: TeamMember): Promise<Result<TeamMember>>;
    updateMemberRole(memberRole: TeamMemberRole, userId: number, teamId: number): Promise<Result<boolean>>;
    transferOwnership(teamId: number, newOwnerId: number, oldOwnerId: number): Promise<Result<boolean>>;
    deleteMember(userId: number, teamId: number): Promise<Result<boolean>>;
}