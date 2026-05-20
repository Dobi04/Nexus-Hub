import axios from "axios";
import type { IProjectApiService, ApiResponse } from "./IProjectApiService";
import { readItem } from "../../helpers/local_storage";
import type { ProjectDto } from "../../models/project/ProjectType";
import type { TaskDto } from "../../models/tasks/TaskType";
import type { TagDto } from "../../models/tags/TagType";
import type { WatcherDto } from "../../models/watchers/WatcherType";

const BASE = import.meta.env.VITE_API_URL + "projects";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: unknown, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

export const projectApi: IProjectApiService = {

    async getAll(id){
        return axios.get<ApiResponse<ProjectDto[]>>(`${BASE}/team/${id}`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to load projects"));
    },

    async add(idTeam, project){
        return axios.post<ApiResponse<void>>(`${BASE}`,{ idTeam: idTeam, name: project.name, description: project.description, deadline: project.deadline,status: project.staus, priority: project.priority  },{ headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to add project"));
    },

    async  getProjectDetails(idTeam){
        return axios.get<ApiResponse<[ProjectDto, TaskDto[], TagDto[], WatcherDto[]]>>(`${BASE}/${idTeam}`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to get project details"));
    },
    
    async updateProject(project){
        return axios.put<ApiResponse<void>>(`${BASE}/${project.id}`,{name: project.name, description: project.description,  deadline: project.deadline, status: project.staus, priority: project.priority},{ headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to add project"));
    },

    async  deleteProject(id){
        return axios.delete<ApiResponse<void>>(`${BASE}/${id}`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to delete project"));
    },

    async addProjectTag(id, name){
        return axios.post<ApiResponse<TagDto>>(`${BASE}/${id}/tags`,{ name: name }, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to add project tag"));
    },

    async deleteTag(idProj, idTag){
        return axios.delete<ApiResponse<void>>(`${BASE}/${idProj}/tags/${idTag}`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to add project"));
    },

    async addWatcher(id, username){
        return axios.post<ApiResponse<WatcherDto>>(`${BASE}/${id}/watch`,{ username: username}, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to add project watcher"));
    },
    
    async  deleteWatcher(id, username){
        return axios.delete<ApiResponse<void>>(`${BASE}/${id}/watch`,{ headers: authHeader(), params: username })
        .then(r => r.data).catch(e => err(e, "Failed to remove project watcher"));
    },
}