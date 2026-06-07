import { api, err } from "../../api_client/apiClientWrap";
import type { ITaskApiService } from "./ITaskApiService";
import type { TaskDto } from "../../models/tasks/TaskType";
import type { Task_Assigness } from "../../models/tasks/Task_Assignees";
import type { Task_Comments } from "../../models/tasks/Task_Comments";
import type { ApiResponse } from "../../models/responses/ApiResponse";

const BASE = "tasks";

export const taskApi: ITaskApiService = {
    async getProjectTasks(id){
        return api.get<ApiResponse<TaskDto[]>>(`${BASE}/${id}`)
        .then(r => r.data).catch(e => err(e, "Failed to get project tasks"));
    },
    async addTask(newTask: TaskDto){
        return api.post<ApiResponse<TaskDto>>(`${BASE}`,{ projectId: newTask.projectId,creatorId: newTask.creatorId, title: newTask.title, description: newTask.description, priority: newTask.priority, deadline: new Date(newTask.deadline), status: newTask.status, estimatedHours: newTask.estimatedHours })
        .then(r => r.data).catch(e => err(e, "Failed to add new task"));
    },
    async getTaskDetails(id){
        return api.get<ApiResponse<[TaskDto, Task_Assigness[], Task_Comments[]]>>(`${BASE}/${id}`)
        .then(r => r.data).catch(e => err(e, "Failed to get task details"));
    },
    async updateTask(task: TaskDto){
        return api.put<ApiResponse<TaskDto>>(`${BASE}/${task.id}`, {title: task.title,creatorId: task.creatorId, description: task.description, deadline: task.deadline, priority: task.priority})
        .then(r => r.data).catch(e => err(e, "Failed to update task"));
    },
    async patchTask(task_id, status){
        return api.patch<ApiResponse<void>>(`${BASE}/${task_id}/status`,{status: status})
        .then(r => r.data).catch(e => err(e, "Failed to change task status"));
    },
    async deleteTask(task_id){
        return api.delete<ApiResponse<void>>(`${BASE}/${task_id}`)
        .then(r => r.data).catch(e => err(e, "Failed to delete task"));
    },
    async addAssignee(task_id, username){
        return api.post<ApiResponse<Task_Assigness>>(`${BASE}/${task_id}/assignees`,{username})
        .then(r => r.data).catch(e => err(e, "Failed to make assignee"));
    },
    async deleteAssignee(task_id, user_id){
        return api.delete<ApiResponse<void>>(`${BASE}/${task_id}/assignees/${user_id}`)
        .then(r => r.data).catch(e => err(e, "Failed to remove assignee"));
    },
    async addComment(id, comment){
        return api.post<ApiResponse<Task_Assigness>>(`${BASE}/${id}/comments`,{comment: comment})
        .then(r => r.data).catch(e => err(e, "Failed to add comment"));
    },
    async deleteComment(task_id, comment_id){
        return api.delete<ApiResponse<void>>(`${BASE}/${task_id}/comments/${comment_id}`)
        .then(r => r.data).catch(e => err(e, "Failed to delete comment"));
    },


}