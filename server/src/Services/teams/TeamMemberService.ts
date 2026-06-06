import { ITeamMemberService } from "../../Domain/services/teams/ITeamMemberService";
import { ITeamMemberRepository } from "../../Domain/repositories/teams/ITeamMemberRepository";
import { CreateTeamMemberDto } from "../../Domain/DTOs/teams/CreateTeamMemberDto";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { TeamMember } from "../../Domain/models/TeamMember";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { TeamMemberDto } from "../../Domain/DTOs/teams/TeamMemberDto";
import { Result } from "../../Domain/types/Result";
import { IAuditService } from "../../Domain/services/audits/IAuditService";
import { ServiceError } from "../../Domain/enums/ServiseError";

export class TeamMemberService implements ITeamMemberService {
    public constructor(
        private readonly teamMemberRepo: ITeamMemberRepository,
        private readonly userRepo: IUserRepository,
        private readonly auditService : IAuditService
    ){}

    async addTeamMember(dto: CreateTeamMemberDto, currentUserId: number): Promise<Result<TeamMemberDto>> {
        const members = await this.teamMemberRepo.findByTeamId(dto.teamId);
        if(members.isErr) 
            return Result.err(members.getError() ?? ServiceError.FAILED_GET, members.getErrorMessage() || "Failed to check existing members!");

        const isOwner = members.getValue()!.some((m) => m.userId === currentUserId && m.role === TeamMemberRole.OWNER);
        if(!isOwner) 
            return Result.err(ServiceError.ACCESS_DENIED, "You lack authority to add new members!");

        const user = await this.userRepo.findByUsername(dto.username);
        if(!user) 
            return Result.err(ServiceError.FAILED_GET, "Failed to get user to add");

        const alreadyMember = members.getValue()!.some((m) => m.userId === dto.userId);
        if(alreadyMember) 
            return Result.err(ServiceError.FAILED_CREATE, "User is already a member!");

        const member = new TeamMember(dto.teamId, user.id, TeamMemberRole.MEMBER, user.username, user.email);
        const result = await this.teamMemberRepo.addMember(member);
        
        if(result.isOk) {
            await this.auditService.log({
                userId: currentUserId,
                action: "PROJECT_WATCHER_ADD",
                entity: result.getValue()!.username,
                entityId: result.getValue()!.teamId,
                ipAddress:  "",
            })
        }

        return result;
    }

    async updateMemberRole(memberRole: TeamMemberRole, teamId: number, userId: number, currentUserId: number): Promise<Result<boolean>> {
        const member = await this.teamMemberRepo.findByTeamId(teamId);
        if(member.isErr) 
            return Result.err(member.getError() ?? new Error("FIND_MEMBERS_ERROR"));

        const targetMember = member.getValue()!.find((m) => m.userId === userId);
        if (!targetMember) 
            return Result.err(ServiceError.FAILED_UPDATE, "User is not a member!");

        const caller = member.getValue()!.find((m) => m.userId === currentUserId);
        if (!caller || caller.role !== TeamMemberRole.OWNER) 
            return Result.err(ServiceError.ACCESS_DENIED, "You lack authority to promote this user!");

        if (userId === currentUserId) 
            return Result.err(ServiceError.ACCESS_DENIED, "You can't promote this user!")

        if (memberRole === TeamMemberRole.OWNER) {
            if (targetMember.role === TeamMemberRole.OWNER) 
                return Result.ok(true);
            return await this.teamMemberRepo.transferOwnership(teamId, userId, currentUserId);
        }

        const result = await this.teamMemberRepo.updateMemberRole(memberRole, teamId, userId);

        if(result.isOk) {
            await this.auditService.log({
                userId: userId,
                action: "PROJECT_WATCHER_UPDATE_ROLE",
                entity: targetMember.username,
                entityId: targetMember.teamId,
                ipAddress:  "",
            })
        }

        return result;
    }

    async deleteMember(teamId: number, userId: number): Promise<Result<boolean>> {
        const member = await this.teamMemberRepo.findByTeamId(teamId);
        if(member.isErr) 
            return Result.err(member.getError() ?? new Error("FIND_MEMBERS_ERROR"));
        
        const isMember = member.getValue()!.find((m) => m.userId === userId);
        if(!isMember) 
            return Result.err(ServiceError.FAILED_DELETE, "User is not a member");
        if(isMember.role === TeamMemberRole.OWNER) 
            return Result.err(ServiceError.ACCESS_DENIED, "You can't remove the owner!");

        const result = await this.teamMemberRepo.deleteMember(userId, teamId);

        if(result.isOk) {
            await this.auditService.log({
                userId: userId,
                action: "PROJECT_WATCHER_ADD",
                entity: isMember.username,
                entityId: isMember.teamId,
                ipAddress:  "",
            })
        }

        return result;
    }
}