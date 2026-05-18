export class ProjectTagDto {
    constructor (
        public projectId: number = 0,
        public tagId: number = 0,
        public name: string = ""
    ) {}
}