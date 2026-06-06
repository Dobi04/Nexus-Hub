import { api, err } from "../../../api_client/apiClientWrap";
import type { TagDto } from "../../../models/tags/TagType";
import type { ApiResponse } from "../../../models/responses/ApiResponse";
import type { IProjectTagApiService } from "./IProjectTagApiService";

const BASE = "projects";

export const projectTagApi: IProjectTagApiService = {
    async addProjectTag(id, name){
        return api.post<ApiResponse<TagDto>>(`${BASE}/${id}/tags`,{ name: name })
        .then(r => r.data).catch(e => err(e, "Failed to add project tag"));
    },

    async deleteTag(idProj, idTag){
        return api.delete<ApiResponse<void>>(`${BASE}/${idProj}/tags/${idTag}`)
        .then(r => r.data).catch(e => err(e, "Failed to add project"));
    },
}