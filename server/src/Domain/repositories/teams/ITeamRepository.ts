import {Team} from "../../models/Team";
import { User } from "../../models/User";
import { TeamMember } from "../../models/TeamMember";
import {UserRole} from "../../enums/UserRole";
import { CreateTeamDto } from "../../DTOs/teams/CreateTeamDto";

export interface ITeamRepository
{
    findAll(): Promise<Team[]>;
    findById(teamId: number): Promise<{team: Team, members: TeamMember[]}>;
    findByUserId(userId: number): Promise<Team[]>;
    create(dto: CreateTeamDto, userId: number): Promise<Team>;
    update(id: number, fields: Partial<Team>): Promise<boolean>;
    delete(teamId: number): Promise<boolean>;
    addMember(teamId: number, userId: number): Promise<boolean>;
    updateMemberRole(userRole: UserRole, userId: number, teamId: number): Promise<boolean>;
    deleteMember(userId: number, teamId: number): Promise<boolean>;
}