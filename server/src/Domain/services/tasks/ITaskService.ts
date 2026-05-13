import {TaskDto} from "../../DTOs/tasks/TaskDto";
import {UpdateTaskDto} from "../../DTOs/tasks/UpdateTaskDto";
import {UpdateTaskStatusDto} from "../../DTOs/tasks/UpdateTaskStatusDto";
import {TaskStatus} from "../../enums/TaskStatus";
import {TaskPriority} from "../../enums/TaskPriority";

export interface ITaskService
{
    getAll(projectId: number): Promise<TaskDto[]>; // grupisano po statusu
    getById(id: number): Promise<TaskDto>; // + asignees + komentari
    create(dto: TaskDto): Promise<TaskDto>;
    update(id: number, title: string, description: string, priority: TaskPriority, deadline: Date): Promise<boolean>;
    updateStatus(id: number, status: TaskStatus): Promise<boolean>;
    delete(dto: TaskDto): Promise<boolean>;
}