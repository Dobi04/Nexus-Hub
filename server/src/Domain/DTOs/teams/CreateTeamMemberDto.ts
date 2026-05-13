import { TeamMemberRole } from "../../enums/TeamMemberRole";

export class CreateTeamMemberDto
{
    constructor (
        public teamId: number = 0,
        public userId: number = 0,
        public role: TeamMemberRole = TeamMemberRole.MEMBER 
    ) {}
}