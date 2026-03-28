// TODO: Replace "Entity" and its fields with your domain model
import { NexusStatus } from "../enums/NexusStatus";

export class Nexus {
  constructor(
    public id: number            = 0,
    public userId: number        = 0,
    public status: NexusStatus  = NexusStatus.PENDING,
    public createdAt: Date       = new Date(),
  ) {}
}
