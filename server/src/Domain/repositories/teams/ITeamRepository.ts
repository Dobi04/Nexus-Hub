import {Team} from "../../models/Team";
import { User } from "../../models/User";
import {UserRole} from "../../enums/UserRole";
import { CreateTeamDto } from "../../DTOs/teams/CreateTeamDto";

export interface ITeamRepository
{
    findAll(): Promise<Team[]>;
    findById(teamId: number): Promise<{team: Team, members: User[]}>;
    findByUserId(userId: number): Promise<Team[]>;
    create(dto: CreateTeamDto, userId: number): Promise<Team>;
    update(newName: string, teamId: number): Promise<boolean>;
    delete(teamId: number): Promise<boolean>;
    addMember(teamId: number, userId: number): Promise<boolean>;
    updateMemberRole(userRole: UserRole, userId: number, teamId: number): Promise<boolean>;
    deleteMember(userId: number, teamId: number): Promise<boolean>;
}