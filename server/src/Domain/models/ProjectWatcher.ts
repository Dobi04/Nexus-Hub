export class ProjectWatcher {
    constructor(
        public projectId: number    = 0,
        public userId: number       = 0,
        public username: string     = "",
        public watchingSince: Date  = new Date()
    ){}
}