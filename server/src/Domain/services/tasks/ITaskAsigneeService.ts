import { TaskAsigneeDto } from "../../DTOs/tasks/TaskAsigneeDto";
import { Result } from "../../types/Result";

export interface ITaskAsigneeService
{
    create(username: string, dto: TaskAsigneeDto): Promise<Result<TaskAsigneeDto>>;
    delete(taskId: number, userId: number): Promise<Result<boolean>>;
}