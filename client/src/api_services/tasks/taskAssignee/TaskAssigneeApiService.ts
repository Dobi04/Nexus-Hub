import { api, err } from "../../../api_client/apiClientWrap";
import type { ApiResponse } from "../../../models/responses/ApiResponse";
import type { Task_Assigness } from "../../../models/tasks/Task_Assignees";
import type { ITaskAassigneeApiService } from "./ITaskAssigneeApiService";

const BASE = "tasks";

export const taskAssigneeApi: ITaskAassigneeApiService = {

async addAssignee(taskId, username){
        return api.post<ApiResponse<Task_Assigness>>(`${BASE}/${taskId}/assignees`,{username})
        .then(r => r.data).catch(e => err(e, "Failed to make assignee"));
    },
    async deleteAssignee(task_id, user_id){
        return api.delete<ApiResponse<void>>(`${BASE}/${task_id}/assignees/${user_id}`)
        .then(r => r.data).catch(e => err(e, "Failed to remove assignee"));
    }
}