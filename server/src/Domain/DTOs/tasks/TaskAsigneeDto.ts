export class TaskAsigneeDto
{
    constructor (
        public taskId: number = 0,
        public userId: number = 0,
        public assignedAt: Date = new Date(),
        public assignedBy: number = 0
    ) {}
}