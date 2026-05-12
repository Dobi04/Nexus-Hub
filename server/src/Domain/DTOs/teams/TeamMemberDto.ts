import { TeamMemberRole } from "../../enums/TeamMemberRole";

export class TeamMemberDto{
    constructor (
        public userId: number = 0,
        public teamId: number = 0,
        public role: TeamMemberRole = TeamMemberRole.MEMBER,
        public joinedAt: Date = new Date()
    ) {}
}