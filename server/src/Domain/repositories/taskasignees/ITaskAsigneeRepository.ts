import {TaskAsignee} from "../../models/TaskAsignee";

export interface ITaskAsigneeRepository
{
    create(taskAsignee: TaskAsignee): Promise<TaskAsignee>;
    delete(taskAsignee: TaskAsignee): Promise<boolean>;
}