import { Team } from '../../models/Team';
import { TeamMember } from '../../models/TeamMember';
import { TeamDto } from '../../DTOs/teams/TeamDto';
import { CreateTeamDto } from '../../DTOs/teams/CreateTeamDto';

export interface ITeamService {
    getAll(): Promise<TeamDto[]>;
    getById(id: number): Promise<[Team, TeamMember[]] | null>;
    getByUserId(userId: number): Promise<TeamDto[]>;
    create(dto: CreateTeamDto, userId: number): Promise<TeamDto | null>;
    update(teamId: number, dto: CreateTeamDto, userId: number): Promise<boolean>;
    //delete(id: number): Promise<boolean>;
}