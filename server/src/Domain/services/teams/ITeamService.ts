import { TeamDto } from '../../DTOs/teams/TeamDto';
import { CreateTeamDto } from '../../DTOs/teams/CreateTeamDto';
import { TeamMemberDto } from '../../DTOs/teams/TeamMemberDto';
import { Result } from '../../types/Result';

export interface ITeamService {
    getAll(): Promise<Result<TeamDto[]>>;
    getById(id: number): Promise<Result<[TeamDto, TeamMemberDto[]]>>;
    getByUserId(userId: number): Promise<Result<TeamDto[]>>;
    create(dto: CreateTeamDto, userId: number): Promise<Result<TeamDto>>
    update(teamId: number, dto: CreateTeamDto, userId: number): Promise<Result<boolean>>;
    delete(id: number): Promise<Result<boolean>>;
}