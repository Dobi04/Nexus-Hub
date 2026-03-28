// TODO: Replace Entity / NexusDto with your domain types
import { Nexus } from "../../models/Nexus";
import { NexusDto } from "../../DTOs/nexus/NexusDto";
import { CreateNexusDto } from "../../DTOs/nexus/CreateNexusDto";

export interface INexusRepository {
  findById(id: number): Promise<NexusDto | null>;
  findAll(page?: number, limit?: number): Promise<NexusDto[]>;
  findByUserId(userId: number): Promise<NexusDto[]>;
  create(dto: CreateNexusDto): Promise<Nexus>;
  update(id: number, fields: Partial<Nexus>): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}
