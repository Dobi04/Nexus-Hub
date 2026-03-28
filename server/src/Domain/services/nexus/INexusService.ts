// TODO: Replace with your domain-specific service interface
import { NexusDto } from "../../DTOs/nexus/NexusDto";
import { CreateNexusDto } from "../../DTOs/nexus/CreateNexusDto";
import { PaginatedListDto } from "../../DTOs/nexus/PaginatedListDto";

export interface INexusService {
  getAll(page?: number, limit?: number): Promise<PaginatedListDto<NexusDto>>;
  getById(id: number): Promise<NexusDto | null>;
  getByUserId(userId: number): Promise<NexusDto[]>;
  create(dto: CreateNexusDto): Promise<NexusDto | null>;
  update(id: number, fields: Partial<NexusDto>): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}
