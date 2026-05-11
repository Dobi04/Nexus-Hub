export class TeamDto
{
    constructor (
        public id: number = 0,
        public name: string = "",
        public description: string = "",
        public image: Buffer | null = null,
        public createdAt: Date = new Date()
    ) {}
}