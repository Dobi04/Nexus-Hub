import {TaskStatus} from "../../enums/TaskStatus";
import {Task} from "../../models/Task";
import {TaskPriority} from "../../enums/TaskPriority";

export interface ITaskRepository
{
    getAll(projectId: number): Promise<Task[]>; // grupisano po statusu
    getById(id: number): Promise<Task>; // + asignees + komentari
    create(task: Task): Promise<Task>;
    update(id: number, title: string, description: string, priority: TaskPriority, deadline: Date): Promise<boolean>;
    updateStatus(id: number, status: TaskStatus): Promise<boolean>;
    delete(id: number): Promise<boolean>;
}