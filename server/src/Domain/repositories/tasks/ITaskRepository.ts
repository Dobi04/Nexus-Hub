import {TaskStatus} from "../../enums/TaskStatus";
import {Task} from "../../models/Task";
import {TaskPriority} from "../../enums/TaskPriority";
import { Result } from '../../../Domain/types/Result';

export interface ITaskRepository
{
    getAll(projectId: number): Promise<Result<Task[]>>; // grupisano po statusu
    getById(id: number): Promise<Result<Task>>; // + asignees + komentari
    create(task: Task): Promise<Result<Task>>;
    update(id: number, title: string, description: string, priority: TaskPriority, deadline: Date): Promise<Result<boolean>>;
    updateStatus(id: number, status: TaskStatus): Promise<Result<boolean>>;
    delete(id: number): Promise<Result<boolean>>;
}