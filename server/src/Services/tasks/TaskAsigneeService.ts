import {ITaskAsigneeService} from "../../Domain/services/tasks/ITaskAsigneeService";
import {TaskAsigneeDto} from "../../Domain/DTOs/tasks/TaskAsigneeDto";
import {ITaskAsigneeRepository} from "../../Domain/repositories/tasks/ITaskAsigneeRepository";
import { TaskAsignee } from "../../Domain/models/TaskAsignee";
import { Result } from "../../Domain/types/Result";
import { ServiceError } from "../../Domain/enums/ServiseError";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";

export class TaskAsigneeService implements ITaskAsigneeService
{
    public constructor (
        private readonly asigneeRepo: ITaskAsigneeRepository,
        private readonly userRepo: IUserRepository
    ) {}

    async create(username: string, dto: TaskAsigneeDto): Promise<Result<TaskAsigneeDto>>
    {   
        const users = await this.userRepo.findByUsername(username);

        if(users.id<=0) return Result.err(ServiceError.FAILED_GET, "Failed to get user with that username!");

        const asignee = dto;
        asignee.userId = users.id;
        const created = await this.asigneeRepo.create(asignee);
        if (created.isErr) return Result.err(created.getError() ?? ServiceError.FAILED_CREATE, created.getErrorMessage() || "Failed to add task assignee!");
        const createdValue = created.getValue()!;

        const user = await this.userRepo.findById(createdValue.userId);
        if(user.id <= 0) return Result.err(ServiceError.FAILED_GET,"Failed to get user for assignee!");

        return Result.ok(new TaskAsigneeDto(createdValue.taskId, createdValue.userId, user.username, createdValue.assignedAt, createdValue.assignedBy));
    }

    async delete(taskId: number, userId: number): Promise<Result<boolean>>
    {
        const deleted = await this.asigneeRepo.delete(taskId, userId);
        if (deleted.isErr) return Result.err(deleted.getError() ?? ServiceError.FAILED_DELETE, deleted.getErrorMessage() || "Failed to remove task assignee!");
        return Result.ok(deleted.getValue()!);
    }
}