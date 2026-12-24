import { User } from "../../models/User";
import { AuthInfo } from "../../types/AuthInfo";
import { Result } from "../../types/Result";

export interface IUserRepository {
  findById(id: number): Promise<User>;
  findAuthInfo(id: number): Promise<Result<AuthInfo>>;
  findByUsername(username: string): Promise<User>;
  findByEmail(email: string): Promise<User>;
  findAll(): Promise<User[]>;
  create(user: User): Promise<User>;
  update(user: User): Promise<boolean>;
  deactivate(id: number): Promise<boolean>;
  promote(id: number): Promise<boolean>;
}
