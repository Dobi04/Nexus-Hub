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

const formatForMySQL = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
         `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

export const projectApi: IProjectApiService = {

    async getAll(id){
        return axios.get<ApiResponse<ProjectDto[]>>(`${BASE}/team/${id}`, { headers: authHeader() })
        .then(r => { console.log(r.data);  return r.data; }).catch(e => err(e, "Failed to load projects"));
    },

    async getAllProjects(){
        return axios.get<ApiResponse<ProjectDto[]>>(`${BASE}/all`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to load projects"));
    },

    async add(idTeam, project){
        return axios.post<ApiResponse<ProjectDto>>(`${BASE}`,{ teamId: idTeam, name: project.name, description: project.description, deadline: formatForMySQL(project.deadline),status: project.status.toLowerCase(), priority: project.priority  },{ headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to add project"));
    },

    async getProjectDetails(id){
        return axios.get<ApiResponse<[ProjectDto, TaskDto[], TagDto[], WatcherDto[]]>>(`${BASE}/${id}`, { headers: authHeader() })
        .then(r => r.data).catch(e => err(e, "Failed to get project details"));
    },
    
    async updateProject(project){
        return axios.put<ApiResponse<void>>(`${BASE}/${project.id}`,{id: project.id, teamId: project.teamId, name: project.name, description: project.description,  deadline: formatForMySQL(project.deadline), status: project.status, priority: project.priority},{ headers: authHeader() })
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