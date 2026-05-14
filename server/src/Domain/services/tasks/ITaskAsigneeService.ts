import { TaskAsigneeDto } from "../../DTOs/tasks/TaskAsigneeDto";

export interface ITaskAsigneeService
{
    create(dto: TaskAsigneeDto): Promise<TaskAsigneeDto>;
    delete(taskId: number, userId: number): Promise<boolean>;
}