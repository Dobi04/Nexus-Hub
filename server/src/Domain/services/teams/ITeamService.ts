import { Team } from '../../models/Team';
import { TeamMember } from '../../models/TeamMember';
import { TeamDto } from '../../DTOs/teams/TeamDto';
import { CreateTeamDto } from '../../DTOs/teams/CreateTeamDto';
import { TeamMemberDto } from '../../DTOs/teamMembers/TeamMemberDto';

export interface ITeamService {
    getAll(): Promise<TeamDto[]>;
    getById(id: number): Promise<[TeamDto, TeamMemberDto[]] | null>;
    getByUserId(userId: number): Promise<TeamDto[]>;
    create(dto: CreateTeamDto, userId: number): Promise<TeamDto | null>;
    update(teamId: number, dto: CreateTeamDto, userId: number): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}