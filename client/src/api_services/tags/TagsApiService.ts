import type { TagDto } from "../../models/tags/TagType";
import type { ITagApiService } from "./ITagsApiService";
import { api, err } from '../../api_client/apiClientWrap';
import type { ApiResponse } from '../../models/responses/ApiResponse';

const BASE = "tags";

export const tagApi: ITagApiService = {
  async getAll(): Promise<ApiResponse<TagDto[]>> {
    return api.get<ApiResponse<TagDto[]>>(`${BASE}`)
      .then(r => r.data).catch(e => err(e, "Failed to load tags"));
  },

  async delete(id) {
    return api.delete<ApiResponse<void>>(`${BASE}/${id}`)
      .then(r => r.data).catch(e => err(e, "Failed to delete tag"));
  },
  async add(name) {
    return api.post<ApiResponse<TagDto>>(`${BASE}`,{name: name })
    .then(r => r.data).catch(e => err(e, "Failed to add project tag"));
  }
}