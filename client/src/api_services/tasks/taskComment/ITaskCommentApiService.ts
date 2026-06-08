import type { ApiResponse } from "../../../models/responses/ApiResponse";
import type { Task_Comments } from "../../../models/tasks/Task_Comments";

export interface ITaskCommentApiService {
    addComment(id: number, comment: string): Promise<ApiResponse<Task_Comments>>;
    deleteComment(task_id: number, comment_id: number): Promise<ApiResponse<void>>;
}