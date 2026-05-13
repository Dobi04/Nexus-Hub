import { ITeamMemberService } from "../../Domain/services/teams/ITeamMemberService";
import { ITeamMemberRepository } from "../../Domain/repositories/teams/ITeamMemberRepository";
import { CreateTeamMemberDto } from "../../Domain/DTOs/teams/CreateTeamMemberDto";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { TeamMember } from "../../Domain/models/TeamMember";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";

export class TeamMemberService implements ITeamMemberService {
    public constructor(
        private readonly teamMemberRepo: ITeamMemberRepository,
        private readonly userRepo: IUserRepository
       //private readonly audits : IAuditService TO-DO
    ){}

    async addTeamMember(dto: CreateTeamMemberDto, userId: number): Promise<boolean> {
        const members = await this.teamMemberRepo.findByTeamId(dto.teamId);

        const isOwner = members.some((m) => m.userId === userId && m.role === TeamMemberRole.OWNER);
        if(!isOwner) return false;

        const alreadyMember = members.some((m) => m.userId === dto.userId);
        if(alreadyMember) return false;

        const user = await this.userRepo.findById(dto.userId);
        const member = new TeamMember(dto.teamId, userId, dto.role, user.username, user.email);
        return this.teamMemberRepo.addMember(member);
    }

    async updateMemberRole(memberRole: TeamMemberRole, teamId: number, userId: number): Promise<boolean> {
        return this.teamMemberRepo.updateMemberRole(memberRole, teamId, userId);
    }

    async deleteMember(teamId: number, userId: number): Promise<boolean> {
        return this.teamMemberRepo.deleteMember(userId, teamId);
    }
}