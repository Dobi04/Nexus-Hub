export class CreateTeamMemberDto
{
    constructor (
        public teamId: number = 0,
        public userId: number = 0,
    ) {}
}