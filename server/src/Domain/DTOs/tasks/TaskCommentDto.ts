export class TaskCommentDto
{
    constructor (
        public id: number = 0,
        public taskId: number = 0,
        public userId: number = 0,
        public content: string = "",
        public username: string = "",
        public createdAt: Date = new Date(),
    ) {}
}