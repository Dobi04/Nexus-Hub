import { ITeamMemberService } from "../../Domain/services/teammembers/ITeamMemberService";
import { ITeamMemberRepository } from "../../Domain/repositories/teammembers/ITeamMemberRepository";
import { CreateTeamMemberDto } from "../../Domain/DTOs/teamMembers/CreateTeamMemberDto";
import { TeamMemberDto } from "../../Domain/DTOs/teamMembers/TeamMemberDto";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { TeamMember } from "../../Domain/models/TeamMember";

export class TeamMemberService implements ITeamMemberService {
    public constructor(
        private readonly teamMemberRepo: ITeamMemberRepository
       //private readonly audits : IAuditService TO-DO
    ){}

    async addTeamMember(dto: CreateTeamMemberDto, userId: number): Promise<boolean> {
        const members = await this.teamMemberRepo.findByTeamId(dto.teamId);

        const isOwner = members.some((m) => m.userId === userId && m.role === TeamMemberRole.OWNER);
        if(!isOwner) return false;

        const alreadyMember = members.some((m) => m.userId === dto.userId);
        if(alreadyMember) return false;
        const member = new TeamMember(dto.teamId, userId, dto.role);
        return this.teamMemberRepo.addMember(member);
    }

    async updateMemberRole(memberRole: TeamMemberRole, teamId: number, userId: number): Promise<boolean> {
        return this.teamMemberRepo.updateMemberRole(memberRole, teamId, userId);
    }

    async deleteMember(teamId: number, userId: number): Promise<boolean> {
        return this.teamMemberRepo.deleteMember(userId, teamId);
    }
}