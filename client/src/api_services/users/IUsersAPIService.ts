import type { ApiResponse } from "../../models/responses/ApiResponse";
import type { UserDto } from "../../models/user/UserTypes";

export interface IUsersAPIService {
  getAll(): Promise<ApiResponse<UserDto[]>>;
  getById(id: number): Promise<ApiResponse<UserDto>>;
  deactivate(id: number): Promise<ApiResponse<void>>;
  promote(id: number): Promise<ApiResponse<void>>;        //Nisam siguran da li ovo treba da ide u zaseban interface
  getMe(): Promise<ApiResponse<UserDto>>;
  updateMe(data: { name: string; surname: string; username: string; email: string; image?: string | null }): Promise<ApiResponse<void>>;
}
