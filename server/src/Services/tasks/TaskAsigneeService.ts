import {ITaskAsigneeService} from "../../Domain/services/tasks/ITaskAsigneeService";
import {TaskAsigneeDto} from "../../Domain/DTOs/tasks/TaskAsigneeDto";
import {ITaskAsigneeRepository} from "../../Domain/repositories/tasks/ITaskAsigneeRepository";
import { TaskAsignee } from "../../Domain/models/TaskAsignee";
import { Result } from "../../Domain/types/Result";
import { ServiceError } from "../../Domain/enums/ServiseError";

export class TaskAsigneeService implements ITaskAsigneeService
{
    public constructor (
        private readonly asigneeRepo: ITaskAsigneeRepository
    ) {}

    async create(dto: TaskAsigneeDto): Promise<Result<TaskAsigneeDto>>
    {
        const asignee = new TaskAsignee(0, dto.userId, dto.assignedAt, dto.assignedBy);
        const created = await this.asigneeRepo.create(asignee);
        if (created.isErr) return Result.err(created.getError() ?? ServiceError.FAILED_CREATE, created.getErrorMessage() || "Failed to add task assignee!");
        const createdValue = created.getValue()!;
        return Result.ok(new TaskAsigneeDto(createdValue.taskId, createdValue.userId, createdValue.assignedAt, createdValue.assignedBy));
    }

    async delete(taskId: number, userId: number): Promise<Result<boolean>>
    {
        const deleted = await this.asigneeRepo.delete(taskId, userId);
        if (deleted.isErr) return Result.err(deleted.getError() ?? ServiceError.FAILED_DELETE, deleted.getErrorMessage() || "Failed to remove task assignee!");
        return Result.ok(deleted.getValue()!);
    }
}