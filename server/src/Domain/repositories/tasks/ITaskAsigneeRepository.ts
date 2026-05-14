import {TaskAsignee} from "../../models/TaskAsignee";

export interface ITaskAsigneeRepository
{
    getByTaskId(taskId: number): Promise<TaskAsignee[]>;
    create(taskAsignee: TaskAsignee): Promise<TaskAsignee>;
    delete(taskId: number, userId: number): Promise<boolean>;
}