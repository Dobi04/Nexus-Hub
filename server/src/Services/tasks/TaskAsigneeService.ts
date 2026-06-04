import {ITaskAsigneeService} from "../../Domain/services/tasks/ITaskAsigneeService";
import {TaskAsigneeDto} from "../../Domain/DTOs/tasks/TaskAsigneeDto";
import {ITaskAsigneeRepository} from "../../Domain/repositories/tasks/ITaskAsigneeRepository";
import { TaskAsignee } from "../../Domain/models/TaskAsignee";
import { Result } from "../../Domain/types/Result";

export class TaskAsigneeService implements ITaskAsigneeService
{
    public constructor (
        private readonly asigneeRepo: ITaskAsigneeRepository
    ) {}

    async create(dto: TaskAsigneeDto): Promise<Result<TaskAsigneeDto>>
    {
        const asignee = new TaskAsignee(0, dto.userId, dto.assignedAt, dto.assignedBy);
        const created = await this.asigneeRepo.create(asignee);
        if (created.isErr) return Result.err(created.getError() ?? new Error("CREATE_TASK_ASIGNEE_DATABASE_ERROR"));
        const createdValue = created.getValue()!;
        return Result.ok(new TaskAsigneeDto(createdValue.taskId, createdValue.userId, createdValue.assignedAt, createdValue.assignedBy));
    }

    async delete(taskId: number, userId: number): Promise<Result<boolean>>
    {
        const deleted = await this.asigneeRepo.delete(taskId, userId);
        if (deleted.isErr) return Result.err(deleted.getError() ?? new Error("DELETE_TASK_ASIGNEE_DATABASE_ERROR"));
        return Result.ok(deleted.getValue()!);
    }
}