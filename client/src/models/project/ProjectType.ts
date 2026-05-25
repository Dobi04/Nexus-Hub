import { ProjectStatus } from "./ProjectStatus";
import { ProjectPriority } from "./ProjectPriority";

export type ProjectDto = {
  id: number;
  teamId: number;
  name: string;
  description: string;
  deadline: Date;
  status: ProjectStatus;
  priority: ProjectPriority;
};

export function createProjectDto(data: Partial<ProjectDto> = {}): ProjectDto {
  return {
    id: 0,
    teamId: 0,
    name: "",
    description: "",
    deadline: new Date(),
    status: ProjectStatus.PLANNING,
    priority: ProjectPriority.MEDIUM,
    ...data
  };
}