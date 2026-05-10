import { CreateTeamMemberDto } from "../../DTOs/teamMembers/CreateTeamMemberDto";
import { TeamMemberDto } from "../../DTOs/teamMembers/TeamMemberDto";

export interface ITeamMemberService {
    addTeamMember(dto: CreateTeamMemberDto, userId: number): Promise<boolean>;
}