import { Team } from '../../models/Team';
import { User } from '../../models/User';
import { TeamDto } from '../../DTOs/teams/TeamDto';
import { CreateTeamDto } from '../../DTOs/teams/CreateTeamDto';

export interface ITeamService {
    getAll(page?: number, limit?: number): Promise<TeamDto[]>;
    getById(id: number): Promise<[Team, User[]] | null>;
    getByUserId(userId: number): Promise<TeamDto[]>;
    create(dto: CreateTeamDto, userId: number): Promise<TeamDto | null>;
    //update(id: number, fields: Partial<TeamDto>): Promise<boolean>;
    //delete(id: number): Promise<boolean>;
}