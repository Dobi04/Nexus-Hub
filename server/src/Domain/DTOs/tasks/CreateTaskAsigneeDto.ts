export class CreateTaskAsigneeDto
{
    constructor (
        public taskId: number = 0,
        public userId: number = 0,
        public assignedBy: number = 0
    ) {}
}