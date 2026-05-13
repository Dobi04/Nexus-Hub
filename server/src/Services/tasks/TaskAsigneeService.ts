import {ITaskAsigneeService} from "../../Domain/services/tasks/ITaskAsigneeService";
import {TaskAsigneeDto} from "../../Domain/DTOs/tasks/TaskAsigneeDto";
import {ITaskAsigneeRepository} from "../../Domain/repositories/tasks/ITaskAsigneeRepository";
import { TaskAsignee } from "../../Domain/models/TaskAsignee";

export class TaskAsigneeService implements ITaskAsigneeService
{
    public constructor (
        private readonly asigneeRepo: ITaskAsigneeRepository
    ) {}

    async create(dto: TaskAsigneeDto): Promise<TaskAsigneeDto>
    {
        const asignee = new TaskAsignee(0, dto.userId, dto.assignedAt, dto.assignedBy);
        const created = await this.asigneeRepo.create(asignee);
        if (created.taskId === 0) return new TaskAsigneeDto();
        return new TaskAsigneeDto(created.taskId, created.userId, created.assignedAt, created.assignedBy);
    }

    async delete(dto: TaskAsigneeDto): Promise<boolean>
    {
        return this.asigneeRepo.delete(new TaskAsignee(dto.taskId, dto.userId, dto.assignedAt, dto.assignedBy));
    }
}