import { TaskAsigneeDto } from "../../DTOs/tasks/TaskAsigneeDto";

export interface ITaskAsigneeService
{
    create(dto: TaskAsigneeDto): Promise<TaskAsigneeDto>;
    delete(dto: TaskAsigneeDto): Promise<boolean>;
}