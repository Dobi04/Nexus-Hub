import { TeamMemberRole } from "../../enums/TeamMemberRole";

export class TeamMemberDto{
    constructor (
        public userId: number = 0,
        public teamId: number = 0,
        public role: TeamMemberRole = TeamMemberRole.MEMBER,
        public username: string = "",
        public email: string = "",
        public joinedAt: Date = new Date()
    ) {}
}