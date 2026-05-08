export class CreateTeamDto {
    
    constructor (
        public name: string = "",
        public description: string | null = null,
        public image: string = "",
    ) {}
}