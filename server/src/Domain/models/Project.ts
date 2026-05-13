import { ProjectPriority } from "../enums/ProjectPriority";
import { ProjectStatus } from "../enums/ProjectStatus";

export class Project {
  constructor(
    public id: number                 = 0,
    public teamId: number             = 0,
    public name: string               = "",
    public description: string        = "",
    public deadline: Date             = new Date(),
    public status: ProjectStatus      = ProjectStatus.PLANNING,
    public priority: ProjectPriority  = ProjectPriority.MEDIUM,
    public createdAt: Date            = new Date(),
    public updatedAt: Date            = new Date()
  ) {}
}
