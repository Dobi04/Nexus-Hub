export class TeamBaseDto
{
    constructor (
        public id: number = 0,
        public name: string = "",
        public description: string = "",
        public image: string | null = null,
        public createdAt: Date = new Date()
    ) {}
}