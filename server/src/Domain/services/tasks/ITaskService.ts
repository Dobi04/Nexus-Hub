import {TaskDto} from "../../DTOs/tasks/TaskDto";
import {UpdateTaskDto} from "../../DTOs/tasks/UpdateTaskDto";
import {UpdateTaskStatusDto} from "../../DTOs/tasks/UpdateTaskStatusDto";
import {TaskStatus} from "../../enums/TaskStatus";
import {TaskPriority} from "../../enums/TaskPriority";
import {TaskCommentDto} from "../../DTOs/tasks/TaskCommentDto";
import {TaskAsigneeDto} from "../../DTOs/tasks/TaskAsigneeDto";

export interface ITaskService
{
    getAll(projectId: number): Promise<TaskDto[]>; // grupisano po statusu
    getById(id: number): Promise<[TaskDto, TaskCommentDto[], TaskAsigneeDto[]]>; // + asignees + komentari
    create(dto: TaskDto): Promise<TaskDto>;
    update(id: number, title: string, description: string, priority: TaskPriority, deadline: Date): Promise<boolean>;
    updateStatus(id: number, status: TaskStatus): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}