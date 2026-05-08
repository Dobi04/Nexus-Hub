export class CreateTeamMemberDto
{
    constructor (
        public teamId: number,
        public userId: number,
    ) {}
}