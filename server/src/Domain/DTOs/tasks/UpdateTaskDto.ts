import {TaskPriority} from "../../enums/TaskPriority";

export class UpdateTaskDto
{
    constructor (
        public title: string = "",
        public description: string = "",
        public priority: TaskPriority = TaskPriority.MEDIUM,
        public deadline: Date = new Date(),
    ) {}
        
}