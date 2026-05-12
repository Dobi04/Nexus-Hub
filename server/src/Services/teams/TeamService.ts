import { ITeamRepository } from "../../Domain/repositories/teams/ITeamRepository";
import { ITeamService } from "../../Domain/services/teams/ITeamService";
import { TeamDto } from "../../Domain/DTOs/teams/TeamDto";
import { CreateTeamDto } from "../../Domain/DTOs/teams/CreateTeamDto";
import { Team } from "../../Domain/models/Team";
import { TeamMemberRole } from "../../Domain/enums/TeamMemberRole";
import { ITeamMemberRepository } from "../../Domain/repositories/teammembers/ITeamMemberRepository";
import { TeamMemberDto } from '../../Domain/DTOs/teamMembers/TeamMemberDto';
import { CreateTeamMemberDto } from "../../Domain/DTOs/teamMembers/CreateTeamMemberDto";
import { TeamMember } from "../../Domain/models/TeamMember";

export class TeamService implements ITeamService {
    public constructor(
        private readonly teamRepo : ITeamRepository,
        private readonly teamMemberRepo: ITeamMemberRepository
        //private readonly audits : IAuditService TO-DO
    ){}

    private toDto(t: Team): TeamDto {
        return new TeamDto(t.id, t.name, t.description, t.image, t.createdAt);
      }

    async getAll(): Promise<TeamDto[]> {
        const teams = await this.teamRepo.findAll();
        return teams.map((t) => this.toDto(t));
    }

    async getByUserId(userId: number): Promise<TeamDto[]>{
        const teams = await this.teamRepo.findByUserId(userId);
        return teams.map((t) => this.toDto(t));
    }

    async create(dto: CreateTeamDto, userId: number): Promise<TeamDto | null>{
        const team = await this.teamRepo.create(dto);
        const ok = await this.teamMemberRepo.addMember(new CreateTeamMemberDto(team.id, userId, TeamMemberRole.OWNER));
        if(team.id === 0 || !ok) return new TeamDto();

        let imageBuffer: Buffer | null = null;

        if (dto.image) {
            const base64 = dto.image.split(",")[1];

            imageBuffer = Buffer.from(base64, "base64");
        }

        return new TeamDto(team.id, dto.name, dto.description, imageBuffer, new Date());
    }

    async getById(id: number): Promise<[TeamDto, TeamMemberDto[]] | null> {
        const team = await this.teamRepo.findById(id);
        if(team.id === 0) return null;
        const members = await this.teamMemberRepo.findByTeamId(id);
        return [this.toDto(team), members];
    }

    async update(teamId: number, dto: CreateTeamDto, userId: number): Promise<boolean> {
        const members = await this.teamMemberRepo.findByTeamId(teamId);
        const isOwner = members.some((m) => m.userId === userId && m.role === TeamMemberRole.OWNER);
        if(!isOwner) return false;

        let imageBuffer: Buffer | null = null;

        if (dto.image) {
            const base64 = dto.image.split(",")[1];

            imageBuffer = Buffer.from(base64, "base64");
        }

        return await this.teamRepo.update(teamId, {name: dto.name, description: dto.description, image: imageBuffer});
    }

    async delete(id: number): Promise<boolean> {
        return this.teamRepo.delete(id);
    }
}