import { ITeamMemberService } from "../../Domain/services/teams/ITeamMemberService";
import { ITeamMemberRepository } from "../../Domain/repositories/teams/ITeamMemberRepository";
import { CreateTeamMemberDto } from "../../Domain/DTOs/teams/CreateTeamMemberDto";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { TeamMember } from "../../Domain/models/TeamMember";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { TeamMemberDto } from "../../Domain/DTOs/teams/TeamMemberDto";

export class TeamMemberService implements ITeamMemberService {
    public constructor(
        private readonly teamMemberRepo: ITeamMemberRepository,
        private readonly userRepo: IUserRepository
       //private readonly audits : IAuditService TO-DO
    ){}

    async addTeamMember(dto: CreateTeamMemberDto, currentUserId: number): Promise<TeamMemberDto> {
        const members = await this.teamMemberRepo.findByTeamId(dto.teamId);

        const isOwner = members.some((m) => m.userId === currentUserId && m.role === TeamMemberRole.OWNER);
        if(!isOwner) return new TeamMemberDto();

        const user = await this.userRepo.findByUsername(dto.username);
        if(!user) return new TeamMemberDto();

        const alreadyMember = members.some((m) => m.userId === dto.userId);
        if(alreadyMember) return new TeamMemberDto();

        const member = new TeamMember(dto.teamId, currentUserId, dto.role, user.username, user.email);
        const result = await this.teamMemberRepo.addMember(member);
        if(result.username.trim() === "") return new TeamMemberDto();
        return new TeamMemberDto(result.userId, result.teamId, result.role, result.username, result.email, result.joinedAt);
    }

    async updateMemberRole(memberRole: TeamMemberRole, teamId: number, userId: number): Promise<boolean> {
        const member = await this.teamMemberRepo.findByTeamId(teamId);
        const isMember = member.some((m) => m.userId === userId);
        if(!isMember) return false;
        return this.teamMemberRepo.updateMemberRole(memberRole, teamId, userId);
    }

    async deleteMember(teamId: number, userId: number): Promise<boolean> {
        const member = await this.teamMemberRepo.findByTeamId(teamId);
        const isMember = member.some((m) => m.userId === userId);
        if(!isMember) return false; 
        return this.teamMemberRepo.deleteMember(userId, teamId);
    }
}