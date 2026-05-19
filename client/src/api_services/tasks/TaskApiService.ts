import axios from "axios";
import type { ITaskApiService, ApiResponse } from "./ITaskApiService";
import { readItem } from "../../helpers/local_storage";
import type { TaskDto } from "../../models/tasks/TaskType";
import type { Task_Assigness } from "../../models/tasks/Task_Assignees";
import type { Task_Comments } from "../../models/tasks/Task_Comments";
import { TaskDto } from '../../models/tasks/TaskType';

const BASE = import.meta.env.VITE_API_URL + "tasks";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

export const teamApi: ITaskApiService = {
    async getProjectTasks(id){
        return axios.get<ApiResponse<TaskDto[]>>(`${BASE}/${id}`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to get project tasks"));
    },
    async addTask(newTask: TaskDto){
        return axios.post<ApiResponse<TaskDto>>(`${BASE}`,{ proj_id: newTask.proj_id, title: newTask.title, desc: newTask.description, priority: newTask.priority, deadline: newTask.deadline, status: newTask.status, est_hours: newTask.estimated_hours }, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to add new task"));
    },
    async getTaskDetails(id){
        return axios.get<ApiResponse<[TaskDto, Task_Assigness[], Task_Comments[]]>>(`${BASE}/${id}`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to get task details"));
    },
    async updateTask(task: TaskDto){
        return axios.put<ApiResponse<TaskDto>>(`${BASE}/${task.task_id}`, {title: task.title, desc: task.description, deadline: task.deadline, priority: task.priority}, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to update task"));
    },
    async patchTask(task_id, status){
        return axios.patch<ApiResponse<void>>(`${BASE}/${task_id}/status`,{status: status}, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to change task status"));
    },
    async deleteTask(task_id){
        return axios.delete<ApiResponse<void>>(`${BASE}/${task_id}`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to delete task"));
    },
    async addAssignee(task_id, username){
        return axios.post<ApiResponse<Task_Assigness>>(`${BASE}/${task_id}/assignees`,{username}, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to make assignee"));
    },
    async deleteAssignee(task_id, user_id){
        return axios.delete<ApiResponse<void>>(`${BASE}/${task_id}/assignees/${user_id}`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to remove assignee"));
    },
    async addComment(id, comment){
        return axios.post<ApiResponse<Task_Assigness>>(`${BASE}/${id}/comments`,{comment: comment}, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to add comment"));
    },
    async deleteComment(task_id, comment_id){
        return axios.delete<ApiResponse<void>>(`${BASE}/${task_id}/comments/${comment_id}`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to delete comment"));
    },


}