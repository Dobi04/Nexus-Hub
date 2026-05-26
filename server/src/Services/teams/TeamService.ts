import { ITeamRepository } from "../../Domain/repositories/teams/ITeamRepository";
import { ITeamService } from "../../Domain/services/teams/ITeamService";
import { TeamDto } from "../../Domain/DTOs/teams/TeamDto";
import { CreateTeamDto } from "../../Domain/DTOs/teams/CreateTeamDto";
import { Team } from "../../Domain/models/Team";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { ITeamMemberRepository } from "../../Domain/repositories/teams/ITeamMemberRepository";
import { TeamMemberDto } from '../../Domain/DTOs/teams/TeamMemberDto';
import { TeamMember } from "../../Domain/models/TeamMember";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { Result } from '../../Domain/types/Result';
import { IAuditService } from "../../Domain/services/audits/IAuditService";

export class TeamService implements ITeamService {
    public constructor(
        private readonly teamRepo : ITeamRepository,
        private readonly teamMemberRepo: ITeamMemberRepository,
        private readonly userRepo: IUserRepository,
        private readonly auditService : IAuditService
    ){}

    private toDto(t: Team): TeamDto {
        let image: string = "";

        if (t.image) {
            image = t.image.toString("base64");
        }

        return new TeamDto(t.id, t.name, t.description, image, t.createdAt);
    }

    private toMemberDto(m: TeamMember): TeamMemberDto {
        return new TeamMemberDto(m.userId, m.teamId, m.role, m.username, m.email, m.joinedAt);
    }

    async getAll(): Promise<Result<TeamDto[], "DB_ERROR">> {
        const teams = await this.teamRepo.findAll();
        if(!teams.success) return teams;

        return { success: teams.success, value: teams.value.map((t) => this.toDto(t))}
    }

    async getById(id: number): Promise<Result<[TeamDto, TeamMemberDto[]], "DB_ERROR">> {
        const team = await this.teamRepo.findById(id);
        if(!team.success) return team;

        const members = await this.teamMemberRepo.findByTeamId(id);
        if(!members.success) return members;

        return { success: true, value: [this.toDto(team.value), members.value.map((m) => this.toMemberDto(m))]};
    }

    async getByUserId(userId: number): Promise<Result<TeamDto[], "DB_ERROR">>{
        const teams = await this.teamRepo.findByUserId(userId);
        if(!teams.success) return teams;

        return { success: teams.success, value: teams.value.map((t) => this.toDto(t))}
    }

    async create(dto: CreateTeamDto, userId: number): Promise<Result<TeamDto, "FAILOVER" | "DB_ERROR" | "NOT_FOUND"| "MEMBER_ERROR">> {
        let imageBuffer: Buffer | null = null;

        if(dto.image) {
            const base64 = dto.image.split(",")[1];
            imageBuffer = Buffer.from(base64, "base64");
        }

        const newTeam = new Team(0, dto.name, dto.description, imageBuffer);
        const repoResult = await this.teamRepo.create(newTeam);

        if(!repoResult.success) return repoResult;

        const team = repoResult.value;
        const user = await this.userRepo.findById(userId);

        const ok = await this.teamMemberRepo.addMember(new TeamMember(team.id, userId, TeamMemberRole.OWNER, user.username, user.email, new Date()));
        if(team.id === 0) return { success: false, error: "NOT_FOUND" };
        if(!ok.success) return { success: false, error: "MEMBER_ERROR" };

        await this.auditService.log({
            userId: null,
            action: "PROJECT_WATCHER_ADD",
            entity: ok.value.username,
            entityId: ok.value.teamId,
            ipAddress:  "",
        });
        
        const teamDto = new TeamDto(team.id, dto.name, dto.description, dto.image, new Date());
        return { success: true, value: teamDto };
    }

    async update(teamId: number, dto: CreateTeamDto, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND" | "NOTHING_CHANGED" | "FORBIDDEN">> {
        const members = await this.teamMemberRepo.findByTeamId(teamId);
        if(!members.success) return { success: members.success, error: members.error }
        const isOwner = members.value.some((m) => m.userId === userId && m.role === TeamMemberRole.OWNER);
        if(!isOwner) return { success: false, error: "FORBIDDEN"};

        let imageBuffer: Buffer | null = null;

        if (dto.image) {
            const base64 = dto.image.split(",")[1];
            imageBuffer = Buffer.from(base64, "base64");
        }

        const exists = await this.teamRepo.findById(teamId);
        if(!exists.success) return { success: false, error: "NOT_FOUND"};

        const result = await this.teamRepo.update(teamId, {name: dto.name, description: dto.description, image: imageBuffer});

        if(result.success) {
            await this.auditService.log({
                userId: null,
                action: "PROJECT_WATCHER_ADD",
                entity: dto.name,
                entityId: teamId,
                ipAddress:  "",
            });
        }

        return result;
    }

    async delete(id: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND">> {
        const exists = await this.teamRepo.findById(id);
        if(!exists.success) return { success: false, error: "NOT_FOUND"};
        
        const result = await this.teamRepo.delete(id);
        if(result.success) {
            await this.auditService.log({
                userId: null,
                action: "PROJECT_WATCHER_ADD",
                entity: exists.value.name,
                entityId: id,
                ipAddress:  "",
            });
        }

        return result;
    }
}