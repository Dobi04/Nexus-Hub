export class TeamDto
{
    constructor (
        public name: string = "",
        public description: string | null = null,
        public image: string = "",
        public createdAt: Date = new Date()
    ) {}
}