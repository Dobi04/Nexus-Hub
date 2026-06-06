import type { ApiResponse } from "../../models/responses/ApiResponse";
import type { UserDto } from "../../models/user/UserTypes";

export interface IUsersAPIService {
  getAll(): Promise<ApiResponse<UserDto[]>>;
  getById(id: number): Promise<ApiResponse<UserDto>>;
  deactivate(id: number): Promise<ApiResponse<void>>;
  promote(id: number): Promise<ApiResponse<void>>;
}
