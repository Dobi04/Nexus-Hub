export class ProjectTag {
    constructor (
        public projectId: number = 0,
        public tagId:     number = 0,
        public addedAt:   Date   = new Date()
    ) {}
}