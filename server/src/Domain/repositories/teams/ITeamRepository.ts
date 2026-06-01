import { Team } from "../../models/Team";
import { Result } from "../../types/Result";

export interface ITeamRepository
{
    findAll(): Promise<Result<Team[]>>;
    findById(id: number): Promise<Result<Team>>;
    findByUserId(userId: number): Promise<Result<Team[]>>;
    create(team: Team): Promise<Result<Team>>;
    update(id: number, fields: Partial<Team>): Promise<Result<boolean>>;
    delete(teamId: number): Promise<Result<boolean>>;
}