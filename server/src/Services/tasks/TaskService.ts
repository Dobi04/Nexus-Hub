import {ITaskService} from "../../Domain/services/tasks/ITaskService";
import {TaskDto} from "../../Domain/DTOs/tasks/TaskDto";
import {ITaskRepository} from "../../Domain/repositories/tasks/ITaskRepository";
import {ITaskCommentRepository} from "../../Domain/repositories/tasks/ICommentRepository";
import {ITaskAsigneeRepository} from "../../Domain/repositories/tasks/ITaskAsigneeRepository";
import {Task} from "../../Domain/models/Task";
import {TaskPriority} from "../../Domain/enums/TaskPriority";
import {TaskStatus} from "../../Domain/enums/TaskStatus";
import {TaskCommentDto} from "../../Domain/DTOs/tasks/TaskCommentDto";
import {TaskAsigneeDto} from "../../Domain/DTOs/tasks/TaskAsigneeDto";
import { Result } from "../../Domain/types/Result";
import { IAuditService } from "../../Domain/services/audits/IAuditService";
import { ServiceError } from "../../Domain/enums/ServiseError";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";

export class TaskService implements ITaskService
{
    public constructor (
        private readonly taskRepo: ITaskRepository,
        private readonly taskCommentRepo: ITaskCommentRepository,
        private readonly taskAsigneeRepo: ITaskAsigneeRepository,
        private readonly userRepo: IUserRepository
    ) {}

    private toDto(t: Task): TaskDto 
    {
        return new TaskDto(t.id, t.creatorId, t.projectId, t.title, t.description, t.priority, t.deadline, t.status, t.estimatedHours);
    }

    async getAll(projectId: number): Promise<Result<TaskDto[]>>
    {
        const tasks = await this.taskRepo.getAll(projectId);
        if (tasks.isErr) return Result.err(tasks.getError() ?? ServiceError.FAILED_GET, tasks.getErrorMessage() || "Failed to get any task!");
        return Result.ok(tasks.getValue()!.map((p) => this.toDto(p)));
    }

    async getById(id: number): Promise<Result<[TaskDto, TaskCommentDto[], TaskAsigneeDto[]]>>
    {
        const task = await this.taskRepo.getById(id);
        if (task.isErr) return Result.err(task.getError() ?? ServiceError.FAILED_GET, task.getErrorMessage() || "Failed to get specified task!");
        const taskValue = task.getValue()!;

        const comments = await this.taskCommentRepo.getByTaskId(id);
        if (comments.isErr) return Result.err(comments.getError() ?? ServiceError.FAILED_GET, comments.getErrorMessage() || "Failed to get comments for task!");
        const commentDtos = comments.getValue()!.map((c) => new TaskCommentDto(c.id, c.taskId, c.userId, c.content, "", c.createdAt));

        const asignees = await this.taskAsigneeRepo.getByTaskId(id);
        if (asignees.isErr) return Result.err(asignees.getError() ?? ServiceError.FAILED_GET, asignees.getErrorMessage() || "Failed to get assignees to the task!");
        
        const asigneeDtos = asignees.getValue()!.map((a) => new TaskAsigneeDto(a.taskId, a.userId, " ", a.assignedAt, a.assignedBy));

        const updatedAssignees = await Promise.all(
            asigneeDtos.map(async (a) => {
                const user = await this.userRepo.findById(a.userId);

                return { ...a, username: user.username };
            })
        );

        const updatedComments = await Promise.all(
            commentDtos.map(async (a) => {
                const user = await this.userRepo.findById(a.userId);

                return { ...a, username: user.username };
            })
        );

        return Result.ok([this.toDto(taskValue), updatedComments, updatedAssignees]);
    }

    async create(dto: TaskDto): Promise<Result<TaskDto>>
    {
        const task = new Task(0, dto.creatorId, dto.projectId, dto.title, dto.description, dto.priority, dto.deadline, dto.status, dto.estimatedHours);
        const created = await this.taskRepo.create(task);
        if (created.isErr) return Result.err(created.getError() ?? ServiceError.FAILED_GET, created.getErrorMessage() || "Failed to create a task!");

        return Result.ok(this.toDto(created.getValue()!));
    }

    async update(id: number, title: string, description: string, priority: TaskPriority, deadline: Date): Promise<Result<boolean>>
    {
        const task = await this.taskRepo.getById(id);
        if (task.isErr) return Result.err(task.getError() ?? ServiceError.FAILED_GET, task.getErrorMessage() || "Failed to get a task to update!");
        const updated = await this.taskRepo.update(id, title, description, priority, deadline);
        if (updated.isErr) return Result.err(updated.getError() ?? ServiceError.FAILED_UPDATE, updated.getErrorMessage() || "Failed to update that task");
        return Result.ok(updated.getValue()!);
    }

    async updateStatus(id: number, status: TaskStatus): Promise<Result<boolean>>
    {
        const task = await this.taskRepo.getById(id);
        if (task.isErr) return Result.err(task.getError() ?? ServiceError.FAILED_GET, task.getErrorMessage() || "Failed to get task to update status!");
        const updated = await this.taskRepo.updateStatus(id, status);
        if (updated.isErr) return Result.err(updated.getError() ?? ServiceError.FAILED_UPDATE, updated.getErrorMessage() || "Failed to change task status!");
        return Result.ok(updated.getValue()!);
    }

    async delete(id: number): Promise<Result<boolean>>
    {
        const task = await this.taskRepo.getById(id);
        if (task.isErr) return Result.err(task.getError() ?? ServiceError.FAILED_GET, task.getErrorMessage() || "Failed to get task to remove!");
        const deleted = await this.taskRepo.delete(task.getValue()!.id);
        if (deleted.isErr) return Result.err(deleted.getError() ?? ServiceError.FAILED_DELETE, deleted.getErrorMessage() || "Failed to delete task!");
        return Result.ok(deleted.getValue()!);
    }
}