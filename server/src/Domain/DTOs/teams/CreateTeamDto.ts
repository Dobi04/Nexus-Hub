export class CreateTeamDto {
    
    constructor (
        public name: string = "",
        public description: string = "",
        public image: string = "",
    ) {}
}