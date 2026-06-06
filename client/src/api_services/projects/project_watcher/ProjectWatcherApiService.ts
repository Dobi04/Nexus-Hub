import { api, err } from "../../../api_client/apiClientWrap"; 
import type { ProjectDto } from "../../../models/project/ProjectType";
import type { WatcherDto } from "../../../models/watchers/WatcherType";
import type { IProjectWatcherApiService } from "./IProjectWatcherApiService";
import { projectApi } from "../ProjectApiService";
import type { ApiResponse } from "../../../models/responses/ApiResponse";

const BASE = "projects";

export const projectWatcherApi: IProjectWatcherApiService = {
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
                const projects = await projectApi.getAll(team.id);

                if (!projects.success || !projects.data)
                    continue;

                for (const proj of projects.data)
                {
                    const projectDetail =
                    await projectApi.getProjectDetails(proj.id);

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