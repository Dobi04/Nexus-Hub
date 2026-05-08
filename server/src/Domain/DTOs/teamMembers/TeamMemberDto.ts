import { TeamMemberRole } from "../../enums/TeamMemberRole";

export class TeamMemberDto{
    constructor (
        userId: number = 0,
        teamId: number = 0,
        role: TeamMemberRole = TeamMemberRole.MEMBER,
        joinedAt: Date = new Date()
    ) {}
}