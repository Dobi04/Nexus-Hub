// TODO: Replace with your domain-specific service implementation
import { INexusService } from "../../Domain/services/nexus/INexusService";
import { INexusRepository } from "../../Domain/repositories/nexus/INexusRepository";
import { NexusDto } from "../../Domain/DTOs/nexus/NexusDto";
import { CreateNexusDto } from "../../Domain/DTOs/nexus/CreateNexusDto";
import { PaginatedListDto } from "../../Domain/DTOs/nexus/PaginatedListDto";

export class NexusService implements INexusService {
  public constructor(private readonly entityRepo: INexusRepository) {}

  async getAll(page = 1, limit = 20): Promise<PaginatedListDto<NexusDto>> {
    const items = await this.entityRepo.findAll(page, limit);
    return new PaginatedListDto(items, items.length, page, limit);
  }

  async getById(id: number): Promise<NexusDto | null> {
    return this.entityRepo.findById(id);
  }

  async getByUserId(userId: number): Promise<NexusDto[]> {
    return this.entityRepo.findByUserId(userId);
  }

  async create(dto: CreateNexusDto): Promise<NexusDto | null> {
    const created = await this.entityRepo.create(dto);
    if (created.id === 0) return null;
    return new NexusDto(created.id, created.userId, created.status, created.createdAt);
  }

  async update(id: number, fields: Partial<NexusDto>): Promise<boolean> {
    return this.entityRepo.update(id, fields);
  }

  async delete(id: number): Promise<boolean> {
    return this.entityRepo.delete(id);
  }
}
