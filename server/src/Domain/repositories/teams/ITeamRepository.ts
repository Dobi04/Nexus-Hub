import {Team} from "../../models/Team";
import { TeamDto } from "../../DTOs/teams/TeamDto";
import { CreateTeamDto } from "../../DTOs/teams/CreateTeamDto";

export interface ITeamRepository
{
    findAll(): Promise<Team[]>;
    findById(id: number): Promise<Team> ;
    findByUserId(userId: number): Promise<Team[]>;
    create(dto: CreateTeamDto): Promise<Team>;
    update(id: number, fields: Partial<Team>): Promise<boolean>;
    delete(teamId: number): Promise<boolean>;
}