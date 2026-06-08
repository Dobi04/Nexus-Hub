import { api, err } from "../../../api_client/apiClientWrap";
import type { ApiResponse } from "../../../models/responses/ApiResponse";
import type { Task_Comments } from "../../../models/tasks/Task_Comments";
import type { ITaskCommentApiService } from "./ITaskCommentApiService";

const BASE = "tasks";

export const taskCommentApi: ITaskCommentApiService = {

    async addComment(id, comment){
        return api.post<ApiResponse<Task_Comments>>(`${BASE}/${id}/comments`,{content: comment})
        .then(r => r.data).catch(e => err(e, "Failed to add comment"));
    },
    async deleteComment(task_id, comment_id){
        return api.delete<ApiResponse<void>>(`${BASE}/${task_id}/comments/${comment_id}`)
        .then(r => r.data).catch(e => err(e, "Failed to delete comment"));
    }
}