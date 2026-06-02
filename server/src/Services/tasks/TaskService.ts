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

export class TaskService implements ITaskService
{
    public constructor (
        private readonly taskRepo: ITaskRepository,
        private readonly taskCommentRepo: ITaskCommentRepository,
        private readonly taskAsigneeRepo: ITaskAsigneeRepository
    ) {}

    private toDto(t: Task): TaskDto 
    {
        return new TaskDto(t.id, t.creatorId, t.projectId, t.title, t.description, t.priority, t.deadline, t.status, t.estimatedHours);
    }

    async getAll(projectId: number): Promise<Result<TaskDto[]>>
    {
        const tasks = await this.taskRepo.getAll(projectId);
        if (tasks.isErr) return Result.err(tasks.getError() ?? new Error("GET_TASKS_DATABASE_ERROR"));
        return Result.ok(tasks.getValue()!.map((p) => this.toDto(p)));
    }

    async getById(id: number): Promise<Result<[TaskDto, TaskCommentDto[], TaskAsigneeDto[]]>>
    {
        const task = await this.taskRepo.getById(id);
        if (task.isErr) return Result.err(task.getError() ?? new Error("GET_TASK_DATABASE_ERROR"));
        const taskValue = task.getValue()!;

        const comments = await this.taskCommentRepo.getByTaskId(id);
        if (comments.isErr) return Result.err(comments.getError() ?? new Error("GET_TASK_COMMENTS_DATABASE_ERROR"));
        const commentDtos = comments.getValue()!.map((c) => new TaskCommentDto(c.id, c.taskId, c.userId, c.content));

        const asignees = await this.taskAsigneeRepo.getByTaskId(id);
        if (asignees.isErr) return Result.err(asignees.getError() ?? new Error("GET_TASK_ASIGNEES_DATABASE_ERROR"));
        const asigneeDtos = asignees.getValue()!.map((a) => new TaskAsigneeDto(a.taskId, a.userId, a.assignedAt, a.assignedBy));

        return Result.ok([this.toDto(taskValue), commentDtos, asigneeDtos]);
    }

    async create(dto: TaskDto): Promise<Result<TaskDto>>
    {
        const task = new Task(0, dto.creatorId, dto.projectId, dto.title, dto.description, dto.priority, dto.deadline, dto.status, dto.estimatedHours);
        const created = await this.taskRepo.create(task);
        if (created.isErr) return Result.err(created.getError() ?? new Error("CREATE_TASK_DATABASE_ERROR"));

        return Result.ok(this.toDto(created.getValue()!));
    }

    async update(id: number, title: string, description: string, priority: TaskPriority, deadline: Date): Promise<Result<boolean>>
    {
        const task = await this.taskRepo.getById(id);
        if (task.isErr) return Result.err(task.getError() ?? new Error("TASK_NOT_FOUND"));
        const updated = await this.taskRepo.update(id, title, description, priority, deadline);
        if (updated.isErr) return Result.err(updated.getError() ?? new Error("UPDATE_TASK_DATABASE_ERROR"));
        return Result.ok(updated.getValue()!);
    }

    async updateStatus(id: number, status: TaskStatus): Promise<Result<boolean>>
    {
        const task = await this.taskRepo.getById(id);
        if (task.isErr) return Result.err(task.getError() ?? new Error("TASK_NOT_FOUND"));
        const updated = await this.taskRepo.updateStatus(id, status);
        if (updated.isErr) return Result.err(updated.getError() ?? new Error("UPDATE_TASK_STATUS_DATABASE_ERROR"));
        return Result.ok(updated.getValue()!);
    }

    async delete(id: number): Promise<Result<boolean>>
    {
        const task = await this.taskRepo.getById(id);
        if (task.isErr) return Result.err(task.getError() ?? new Error("TASK_NOT_FOUND"));
        const deleted = await this.taskRepo.delete(task.getValue()!.id);
        if (deleted.isErr) return Result.err(deleted.getError() ?? new Error("DELETE_TASK_DATABASE_ERROR"));
        return Result.ok(deleted.getValue()!);
    }
}