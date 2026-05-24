import { ProjectStatus } from "./ProjectStatus";
import { ProjectPriority } from "./ProjectPriority";

export type ProjectDto = {
  id: number;
  idTim: number;
  name: string;
  description: string;
  deadline: Date;
  status: ProjectStatus;
  priority: ProjectPriority;
};
