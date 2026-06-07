import { IUserService } from "../../Domain/services/users/IUserService";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { UserDto } from "../../Domain/DTOs/users/UserDto";

export class UserService implements IUserService {
  public constructor(private readonly userRepo: IUserRepository) {}

  async getAll(): Promise<UserDto[]> {
    const users = await this.userRepo.findAll();
    return users.map((u) => new UserDto(u.id, u.username, u.email, u.role, u.isActive, u.name, u.surname, u.image ? u.image.toString("base64") : null));
  }

  async getById(id: number): Promise<UserDto | null> {
    const u = await this.userRepo.findById(id);
    if (u.id === 0) return null;
    return new UserDto(u.id, u.username, u.email, u.role, u.isActive, u.name, u.surname, u.image ? u.image.toString("base64") : null);
  }

  async deactivate(id: number): Promise<boolean> {
    return this.userRepo.deactivate(id);
  }

  async promote(id: number): Promise<boolean> {
    return this.userRepo.promote(id);
  }

  async update(id: number, name: string, surname: string, username: string, email: string, image: Buffer | null): Promise<boolean> {
    const u = await this.userRepo.findById(id);
    if (u.id === 0) return false;
    u.name     = name;
    u.surname  = surname;
    u.username = username;
    u.email    = email;
    u.image    = image;
    return this.userRepo.update(u);
  }
}
