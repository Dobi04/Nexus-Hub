import { UserDto } from "../../DTOs/users/UserDto";

export interface IUserService {
  getAll(): Promise<UserDto[]>;
  getById(id: number): Promise<UserDto | null>;
  deactivate(id: number): Promise<boolean>;
  promote(id: number): Promise<boolean>;
  update(id: number, name: string, surname: string, username: string, email: string, image: Buffer | null): Promise<boolean>;
}
