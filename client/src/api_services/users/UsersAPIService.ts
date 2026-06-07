import { api, err } from "../../api_client/apiClientWrap";
import type { IUsersAPIService } from "./IUsersAPIService";
import type { UserDto } from "../../models/user/UserTypes";
import type { ApiResponse } from "../../models/responses/ApiResponse";

const BASE = "users";

export const usersApi: IUsersAPIService = {
  async getAll() {
    return api.get<ApiResponse<UserDto[]>>(BASE)
      .then(r => r.data).catch(e => err(e, "Failed to load users"));
  },
  async getById(id) {
    return api.get<ApiResponse<UserDto>>(`${BASE}/${id}`)
      .then(r => r.data).catch(e => err(e, "Failed to load user"));
  },
  async deactivate(id) {
    return api.patch<ApiResponse<void>>(`${BASE}/${id}/deactivate`, {})
      .then(r => r.data).catch(e => err(e, "Failed to deactivate user"));
  },
  async promote(id) {
    return api.post<ApiResponse<void>>(`${BASE}/${id}/promote`, {})
      .then(r => r.data).catch(e => err(e, "Failed to promote user"));
  },
  async getMe() {
    console.log("GETME")
    return api.get<ApiResponse<UserDto>>(`${BASE}/me`)
      .then(r => r.data).catch(e => err(e, "Failed to load profile"));
  },
  async updateMe(data) {
    console.log("GETME")
    return api.patch<ApiResponse<void>>(`${BASE}/me`, data)
      .then(r => r.data).catch(e => err(e, "Failed to update profile"));
  }
};
