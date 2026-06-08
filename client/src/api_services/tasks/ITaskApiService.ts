import type { TaskDto } from "../../models/tasks/TaskType";
import type { Task_Assigness } from "../../models/tasks/Task_Assignees";
import type { Task_Comments } from "../../models/tasks/Task_Comments";
import { TaskStatus } from '../../models/tasks/TaskStatus';
import type { ApiResponse } from "../../models/responses/ApiResponse";

export interface ITaskApiService {
    getProjectTasks(id: number): Promise<ApiResponse<TaskDto[]>>;
    addTask(newTask: TaskDto): Promise<ApiResponse<TaskDto>>;
    getTaskDetails(id: number): Promise<ApiResponse<[TaskDto, Task_Comments[], Task_Assigness[]]>>;     //Ovo krsi solid ali ponovo preveliki posao za ispravljanje
    updateTask(task: TaskDto): Promise<ApiResponse<TaskDto>>;
    patchTask(task_id: number, status: TaskStatus): Promise<ApiResponse<void>>;
    deleteTask(task_id: number): Promise<ApiResponse<void>>;
}