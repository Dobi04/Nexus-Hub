export class TeamDto
{
    constructor (
        public name: string = "",
        public description: string = "",
        public image: string = "",
        public createdAt: Date = new Date()
    ) {}
}