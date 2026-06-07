import { TaskPriority } from "./TaskPriority";
import { TaskStatus } from "./TaskStatus";


export type TaskDto = {
  id: number;
  creatorId: number;
  projectId: number;
  title: string;
  description: string;
  priority: TaskPriority;
  deadline: Date;
  status: TaskStatus;
  estimatedHours: number;
};
