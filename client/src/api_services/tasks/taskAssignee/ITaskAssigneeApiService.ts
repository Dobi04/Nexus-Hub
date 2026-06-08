import type { ApiResponse } from "../../../models/responses/ApiResponse";
import type { Task_Assigness } from "../../../models/tasks/Task_Assignees";

export interface ITaskAassigneeApiService {
    addAssignee(task_id: number, username: string): Promise<ApiResponse<Task_Assigness>>;
    deleteAssignee(task_id: number, user_id: number): Promise<ApiResponse<void>>;
}