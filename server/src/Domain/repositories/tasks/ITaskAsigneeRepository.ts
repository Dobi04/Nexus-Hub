import {TaskAsignee} from "../../models/TaskAsignee";
import { Result } from "../../types/Result";

export interface ITaskAsigneeRepository
{
    getByTaskId(taskId: number): Promise<Result<TaskAsignee[]>>;
    create(taskAsignee: TaskAsignee): Promise<Result<TaskAsignee>>;
    delete(taskId: number, userId: number): Promise<Result<boolean>>;
}