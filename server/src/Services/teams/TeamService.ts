import { ITeamRepository } from "../../Domain/repositories/teams/ITeamRepository";
import { ITeamService } from "../../Domain/services/teams/ITeamService";
import { TeamDto } from "../../Domain/DTOs/teams/TeamDto";
import { CreateTeamDto } from "../../Domain/DTOs/teams/CreateTeamDto";

export class TeamService implements ITeamService {
    public constructor(
        private readonly teamRepo : ITeamRepository,
        //private readonly audits : IAuditService TO-DO
    ){}

    async getAll(page?: number, limit?: number): Promise<TeamDto[]> {
        const teams = await this.teamRepo.findAll();
        return teams.map((t) => new TeamDto(t.name, t.description, t.image, t.createdAt));
    }

    async getByUserId(userId: number): Promise<TeamDto[]>{
        const teams = await this.teamRepo.findByUserId(userId);
        return teams.map((t) => new TeamDto(t.name, t.description, t.image, t.createdAt));
    }

    async create(dto: CreateTeamDto, userId: number): Promise<TeamDto | null>{
        const team = await this.teamRepo.create(dto, userId);
        if(team.id === 0) return new TeamDto();
        return new TeamDto(dto.name, dto.description, dto.description, new Date());
    }
}