import { api, err } from "../../api_client/apiClientWrap";
import type { IProjectApiService, ApiResponse } from "./IProjectApiService";
import type { ProjectDto } from "../../models/project/ProjectType";
import type { TaskDto } from "../../models/tasks/TaskType";
import type { TagDto } from "../../models/tags/TagType";
import type { WatcherDto } from "../../models/watchers/WatcherType";

const BASE = "projects";

const formatForMySQL = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
         `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

export const projectApi: IProjectApiService = {

    async getAll(id){
        return api.get<ApiResponse<ProjectDto[]>>(`${BASE}/team/${id}`)
        .then(r => { return r.data; }).catch(e => err(e, "Failed to load projects"));
    },

    async getAllProjects(){
        return api.get<ApiResponse<ProjectDto[]>>(`${BASE}/all`)
        .then(r => r.data).catch(e => err(e, "Failed to load projects"));
    },

    async add(idTeam, project){
        return api.post<ApiResponse<ProjectDto>>(`${BASE}`,{ teamId: idTeam, name: project.name, description: project.description, deadline: formatForMySQL(project.deadline),status: project.status.toLowerCase(), priority: project.priority  })
        .then(r => r.data).catch(e => err(e, "Failed to add project"));
    },

    async getProjectDetails(id){
        return api.get<ApiResponse<[ProjectDto, TaskDto[], TagDto[], WatcherDto[]]>>(`${BASE}/${id}`)
        .then(r => r.data).catch(e => err(e, "Failed to get project details"));
    },
    
    async updateProject(project){
        return api.put<ApiResponse<void>>(`${BASE}/${project.id}`,{id: project.id, teamId: project.teamId, name: project.name, description: project.description,  deadline: formatForMySQL(project.deadline), status: project.status, priority: project.priority})
        .then(r => r.data).catch(e => err(e, "Failed to add project"));
    },

    async  deleteProject(id){
        return api.delete<ApiResponse<void>>(`${BASE}/${id}`)
        .then(r => r.data).catch(e => err(e, "Failed to delete project"));
    },

    async addProjectTag(id, name){
        return api.post<ApiResponse<TagDto>>(`${BASE}/${id}/tags`,{ name: name })
        .then(r => r.data).catch(e => err(e, "Failed to add project tag"));
    },

    async deleteTag(idProj, idTag){
        return api.delete<ApiResponse<void>>(`${BASE}/${idProj}/tags/${idTag}`)
        .then(r => r.data).catch(e => err(e, "Failed to add project"));
    },

    async addWatcher(id, username){
        return api.post<ApiResponse<WatcherDto>>(`${BASE}/${id}/watch`,{ username: username})
        .then(r => r.data).catch(e => err(e, "Failed to add project watcher"));
    },
    
    async  deleteWatcher(id, username){
        return api.delete<ApiResponse<void>>(`${BASE}/${id}/watch`,{ params: { username: username } })
        .then(r => r.data).catch(e => err(e, "Failed to remove project watcher! " + e));
    },

    async getAllWatcherProject(id, teams)
    {
        try {

            const allWatcherProjects: ProjectDto[] = [];

            for (const team of teams)
            {
                const projects = await this.getAll(team.id);

                if (!projects.success || !projects.data)
                    continue;

                for (const proj of projects.data)
                {
                    const projectDetail =
                    await this.getProjectDetails(proj.id);

                    if (!projectDetail.success || !projectDetail.data)
                    continue;

                    const watchers = projectDetail.data[3];
                    const isWatching = watchers.findIndex(x => x.userId === id) !== -1;

                    if (isWatching) allWatcherProjects.push(projectDetail.data[0]);
                }
            }

            return {
                success: true,
                message: "",
                data: allWatcherProjects
            };

        }
        catch (e)
        {
            return err(e, "Failed to get any project!");
        }
    }
}