import { ITeamMemberService } from "../../Domain/services/teams/ITeamMemberService";
import { ITeamMemberRepository } from "../../Domain/repositories/teams/ITeamMemberRepository";
import { CreateTeamMemberDto } from "../../Domain/DTOs/teams/CreateTeamMemberDto";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { TeamMember } from "../../Domain/models/TeamMember";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { TeamMemberDto } from "../../Domain/DTOs/teams/TeamMemberDto";
import { Result } from "../../Domain/types/Result";
import { IAuditService } from "../../Domain/services/audits/IAuditService";

export class TeamMemberService implements ITeamMemberService {
    public constructor(
        private readonly teamMemberRepo: ITeamMemberRepository,
        private readonly userRepo: IUserRepository,
        private readonly auditService : IAuditService
    ){}

    async addTeamMember(dto: CreateTeamMemberDto, currentUserId: number): Promise<Result<TeamMemberDto, "FAILOVER" | "DB_ERROR" | "FORBIDDEN" | "NOT_FOUND" | "ALREADY_MEMBER">> {
        const members = await this.teamMemberRepo.findByTeamId(dto.teamId);
        if(!members.success) return { success: members.success, error: members.error};

        const isOwner = members.value.some((m) => m.userId === currentUserId && m.role === TeamMemberRole.OWNER);
        if(!isOwner) return { success: false, error: "FORBIDDEN"};

        const user = await this.userRepo.findByUsername(dto.username);
        if(!user) return { success: false, error: "NOT_FOUND"};

        const alreadyMember = members.value.some((m) => m.userId === dto.userId);
        if(alreadyMember) return { success: false, error: "ALREADY_MEMBER"};

        const member = new TeamMember(dto.teamId, user.id, TeamMemberRole.MEMBER, user.username, user.email);
        const result = await this.teamMemberRepo.addMember(member);
        
        if(result.success) {
            await this.auditService.log({
                userId: null,
                action: "PROJECT_WATCHER_ADD",
                entity: result.value.username,
                entityId: result.value.teamId,
                ipAddress:  "",
            })
        }

        return result;
    }

    async updateMemberRole(memberRole: TeamMemberRole, teamId: number, userId: number, currentUserId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_A_MEMBER" | "FORBIDDEN">> {
        const member = await this.teamMemberRepo.findByTeamId(teamId);
        if (!member.success) return { success: false, error: "NOT_A_MEMBER" };

        const targetMember = member.value.find((m) => m.userId === userId);
        if (!targetMember) return { success: false, error: "NOT_A_MEMBER" };

        const caller = member.value.find((m) => m.userId === currentUserId);
        if (!caller || caller.role !== TeamMemberRole.OWNER) return { success: false, error: "FORBIDDEN" };

        if (userId === currentUserId) return { success: false, error: "FORBIDDEN" };

        if (memberRole === TeamMemberRole.OWNER) {
            if (targetMember.role === TeamMemberRole.OWNER) return { success: true, value: true };
            return await this.teamMemberRepo.transferOwnership(teamId, userId, currentUserId);
        }

        const result = await this.teamMemberRepo.updateMemberRole(memberRole, teamId, userId);

        if(result.success) {
            await this.auditService.log({
                userId: null,
                action: "PROJECT_WATCHER_ADD",
                entity: targetMember.username,
                entityId: targetMember.teamId,
                ipAddress:  "",
            })
        }

        return result;
    }

    async deleteMember(teamId: number, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_A_MEMBER" | "FORBIDDEN">> {
        const member = await this.teamMemberRepo.findByTeamId(teamId);
        if (!member.success) return { success: member.success, error: member.error };
        
        const isMember = member.value.find((m) => m.userId === userId);
        if(!isMember) return { success: false, error: "NOT_A_MEMBER"};
        if(isMember.role === TeamMemberRole.OWNER) return { success: false, error: "FORBIDDEN"};

        const result = await this.teamMemberRepo.deleteMember(userId, teamId);

        if(result.success) {
            await this.auditService.log({
                userId: null,
                action: "PROJECT_WATCHER_ADD",
                entity: isMember.username,
                entityId: isMember.teamId,
                ipAddress:  "",
            })
        }

        return result;
    }
}