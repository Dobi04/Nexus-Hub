import {TaskStatus} from "../../enums/TaskStatus";

export class UpdateTaskStatusDto
{
    constructor (
        public status: TaskStatus = TaskStatus.TODO,
    ) {}
}