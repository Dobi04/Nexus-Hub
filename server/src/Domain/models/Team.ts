export class Team
{
    constructor (
        public id: number = 0,
        public name: string = "",
        public description: string = "",
        public image: string = "",
        public createdAt: Date = new Date(),
        public updatedAt: Date = new Date()
    ) {}
}