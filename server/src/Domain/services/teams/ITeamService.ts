import { TeamDto } from '../../DTOs/teams/TeamDto';
import { CreateTeamDto } from '../../DTOs/teams/CreateTeamDto';
import { TeamMemberDto } from '../../DTOs/teams/TeamMemberDto';
import { Result } from '../../types/Result';

export interface ITeamService {
    getAll(): Promise<TeamDto[]>;
    getById(id: number): Promise<[TeamDto, TeamMemberDto[]]>;
    getByUserId(userId: number): Promise<TeamDto[]>;
    create(dto: CreateTeamDto, userId: number): Promise<Result<TeamDto, "FAILOVER" | "DB_ERROR" | "NOT_FOUND"| "MEMBER_ERROR">>
    update(teamId: number, dto: CreateTeamDto, userId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND" | "NOTHING_CHANGED" | "FORBIDDEN">>;
    delete(id: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR" | "NOT_FOUND">>;
}