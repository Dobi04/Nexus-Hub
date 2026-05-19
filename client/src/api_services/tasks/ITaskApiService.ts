import type { TaskDto } from "../../models/tasks/TaskType";
import type { Task_Assigness } from "../../models/tasks/Task_Assignees";
import type { Task_Comments } from "../../models/tasks/Task_Comments";
import { TaskStatus } from '../../models/tasks/TaskStatus';

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface ITaskApiService {
    getProjectTasks(id: number): Promise<ApiResponse<TaskDto[]>>;
    addTask(newTask: TaskDto): Promise<ApiResponse<TaskDto>>;
    getTaskDetails(id: number): Promise<ApiResponse<[TaskDto, Task_Assigness[], Task_Comments[]]>>;
    updateTask(task: TaskDto): Promise<ApiResponse<TaskDto>>;
    patchTask(task_id: number, status: TaskStatus): Promise<ApiResponse<void>>;
    deleteTask(task_id: number): Promise<ApiResponse<void>>;
    addAssignee(task_id: number, username: string): Promise<ApiResponse<Task_Assigness>>;
    deleteAssignee(task_id: number, user_id: number): Promise<ApiResponse<void>>;
    addComment(id: number, comment: string): Promise<ApiResponse<Task_Assigness>>;
    deleteComment(task_id: number, comment_id: number): Promise<ApiResponse<void>>;
}