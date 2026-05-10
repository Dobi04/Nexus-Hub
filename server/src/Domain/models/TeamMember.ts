import {TeamMemberRole} from "../enums/TeamMemberRole";

export class TeamMember
{
    constructor (
        public teamId: number,
        public userId: number,
        public role: TeamMemberRole = TeamMemberRole.MEMBER,
        public joinedAt: Date
    ) {}
}