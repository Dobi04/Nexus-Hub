import {ITaskService} from "../../Domain/services/tasks/ITaskService";
import {TaskDto} from "../../Domain/DTOs/tasks/TaskDto";
import {ITaskRepository} from "../../Domain/repositories/tasks/ITaskRepository";
import {Task} from "../../Domain/models/Task";
import {TaskPriority} from "../../Domain/enums/TaskPriority";
import {TaskStatus} from "../../Domain/enums/TaskStatus";

export class TaskService implements ITaskService
{
    public constructor (
        private readonly taskRepo: ITaskRepository,
    ) {}

    private toDto(t: Task): TaskDto 
    {
        return new TaskDto(t.id, t.creatorId, t.projectId, t.title, t.description, t.priority, t.deadline, t.status, t.estimatedHours);
    }

    async getAll(projectId: number): Promise<TaskDto[]>
    {
        const tasks = await this.taskRepo.getAll(projectId);
        return tasks.map((t) => this.toDto(t));
    }

    async getById(id: number): Promise<TaskDto>
    {
        const task = await this.taskRepo.getById(id);
        return this.toDto(task);
    }

    async create(dto: TaskDto): Promise<TaskDto>
    {
        const task = new Task(0, dto.creatorId, dto.projectId, dto.title, dto.description, dto.priority, dto.deadline, dto.status, dto.estimatedHours);
        const created = await this.taskRepo.create(task);
        if (created.id === 0) return new TaskDto();
        return this.toDto(created);
    }

    async update(id: number, title: string, description: string, priority: TaskPriority, deadline: Date): Promise<boolean>
    {
        const task = await this.taskRepo.getById(id);
        if (!task) return false;
        return this.taskRepo.update(id, title, description, priority, deadline);
    }

    async updateStatus(id: number, status: TaskStatus): Promise<boolean>
    {
        const task = await this.taskRepo.getById(id);
        if (!task) return false;
        return this.taskRepo.updateStatus(id, status);
    }

    async delete(dto: TaskDto): Promise<boolean>
    {
        const task = await this.taskRepo.getById(dto.id);
        if (!task) return false;
        return this.taskRepo.delete(task);
    }
}