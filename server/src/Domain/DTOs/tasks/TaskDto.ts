import {TaskPriority} from "../../enums/TaskPriority";
import {TaskStatus} from "../../enums/TaskStatus";

export class TaskDto
{
    constructor (
        public id: number = 0,
        public creatorId: number = 0,
        public projectId: number = 0,
        public title: string = "",
        public description: string = "",
        public priority: TaskPriority = TaskPriority.MEDIUM,
        public deadline: Date = new Date(),
        public status: TaskStatus = TaskStatus.TODO,
        public estimatedHours: number = 0,
    ) {}
        
}