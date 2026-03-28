// TODO: Replace with your domain-specific DTO fields
import { NexusStatus } from "../../enums/NexusStatus";

export class NexusDto {
  constructor(
    public id: number            = 0,
    public userId: number        = 0,
    public status: NexusStatus  = NexusStatus.PENDING,
    public createdAt: Date       = new Date(),
  ) {}
}
