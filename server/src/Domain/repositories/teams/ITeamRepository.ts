import { Team } from "../../models/Team";
import { Result } from "../../types/Result";

export interface ITeamRepository
{
    findAll(): Promise<Result<Team[], "DB_ERROR">>;
    findById(id: number): Promise<Result<Team, "DB_ERROR">>;
    findByUserId(userId: number): Promise<Result<Team[],  "DB_ERROR">>;
    create(team: Team): Promise<Result<Team, "FAILOVER" | "DB_ERROR">>;
    update(id: number, fields: Partial<Team>): Promise<Result<boolean, "FAILOVER" | "NOTHING_CHANGED" | "DB_ERROR">>;
    delete(teamId: number): Promise<Result<boolean, "FAILOVER" | "DB_ERROR">>;
}