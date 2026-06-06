import {TaskDto} from "../../DTOs/tasks/TaskDto";
import {UpdateTaskDto} from "../../DTOs/tasks/UpdateTaskDto";
import {UpdateTaskStatusDto} from "../../DTOs/tasks/UpdateTaskStatusDto";
import {TaskStatus} from "../../enums/TaskStatus";
import {TaskPriority} from "../../enums/TaskPriority";
import {TaskCommentDto} from "../../DTOs/tasks/TaskCommentDto";
import {TaskAsigneeDto} from "../../DTOs/tasks/TaskAsigneeDto";
import { Result } from '../../types/Result';

export interface ITaskService
{
    getAll(projectId: number): Promise<Result<TaskDto[]>>; // grupisano po statusu
    getById(id: number): Promise<Result<[TaskDto, TaskCommentDto[], TaskAsigneeDto[]]>>; // + asignees + komentari
    create(dto: TaskDto): Promise<Result<TaskDto>>;
    update(id: number, title: string, description: string, priority: TaskPriority, deadline: Date): Promise<Result<boolean>>;
    updateStatus(id: number, status: TaskStatus): Promise<Result<boolean>>;
    delete(id: number): Promise<Result<boolean>>;
}