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

    async getAll(): Promise<Result<TeamDto[]>> {
        const teams = await this.teamRepo.findAll();
        if(teams.isErr) 
            return Result.err(teams.getError() ?? new Error("GET_TEAMS_DATABASE_ERROR"));

        return  Result.ok(teams.getValue()!.map((t) => this.toDto(t)));
    }

    async getById(id: number): Promise<Result<[TeamDto, TeamMemberDto[]]>> {
        const team = await this.teamRepo.findById(id);
        if(team.isErr) 
            return Result.err(team.getError() ?? new Error("FIND_TEAM_DATABASE_ERROR"));

        const members = await this.teamMemberRepo.findByTeamId(id);
        if(members.isErr) 
            return Result.err(members.getError() ?? new Error("FIND_MEMBERS_DATABASE_ERROR"));

        return Result.ok([this.toDto(team.getValue()!), members.getValue()!.map((m) => this.toMemberDto(m))]);
    }

    async getByUserId(userId: number): Promise<Result<TeamDto[]>>{
        const teams = await this.teamRepo.findByUserId(userId);
        if(teams.isErr) 
            return Result.err(teams.getError() ?? new Error("FIND_TEAMS_DATABASE_ERROR"));

        return Result.ok(teams.getValue()!.map((t) => this.toDto(t)));
    }

    async create(dto: CreateTeamDto, userId: number): Promise<Result<TeamDto>> {
        let imageBuffer: Buffer | null = null;

        if(dto.image) {
            const base64 = dto.image.split(",")[1];
            imageBuffer = Buffer.from(base64, "base64");
        }

        const newTeam = new Team(0, dto.name, dto.description, imageBuffer);
        const repoResult = await this.teamRepo.create(newTeam);

        if(repoResult.isErr) 
            return Result.err(repoResult.getError() ?? new Error("CREATE_TEAM_DATABASE_ERROR"));

        const team = repoResult.getValue()!;
        const user = await this.userRepo.findById(userId);

        const ok = await this.teamMemberRepo.addMember(new TeamMember(team.id, userId, TeamMemberRole.OWNER, user.username, user.email, new Date()));
        if(team.id === 0) 
            return Result.err(new Error("NOT_FOUND"));
        if(ok.isErr) 
            return Result.err(ok.getError() ?? new Error("ADD_MEMBER_DATABASE_ERROR"));

        await this.auditService.log({
            userId: null,
            action: "PROJECT_WATCHER_ADD",
            entity: ok.getValue()!.username,
            entityId: ok.getValue()!.teamId,
            ipAddress:  "",
        });
        
        const teamDto = new TeamDto(team.id, dto.name, dto.description, dto.image, new Date());
        return Result.ok(teamDto);
    }

    async update(teamId: number, dto: CreateTeamDto, userId: number): Promise<Result<boolean>> {
        const members = await this.teamMemberRepo.findByTeamId(teamId);
        if(members.isErr) 
            return Result.err(members.getError() ?? new Error("FIND_MEMBERS_DATABASE_ERROR"));

        const isOwner = members.getValue()!.some((m) => m.userId === userId && m.role === TeamMemberRole.OWNER);
        if(!isOwner) 
            return Result.err(new Error("FORBIDDEN"));

        let imageBuffer: Buffer | null = null;

        if (dto.image) {
            const base64 = dto.image.split(",")[1];
            imageBuffer = Buffer.from(base64, "base64");
        }

        const exists = await this.teamRepo.findById(teamId);
        if(exists.isErr) 
            return Result.err(new Error("NOT_FOUND"));

        const result = await this.teamRepo.update(teamId, {name: dto.name, description: dto.description, image: imageBuffer});

        if(result.isOk) {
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

    async delete(id: number): Promise<Result<boolean>> {
        const exists = await this.teamRepo.findById(id);
        if(exists.isErr) 
            return Result.err(new Error("NOT_FOUND"));
        
        const result = await this.teamRepo.delete(id);
        if(result.isOk) {
            await this.auditService.log({
                userId: null,
                action: "PROJECT_WATCHER_ADD",
                entity: exists.getValue()!.name,
                entityId: id,
                ipAddress:  "",
            });
        }

        return result;
    }
}