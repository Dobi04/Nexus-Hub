import { TaskPriority } from "./TaskPriority";
import { TaskStatus } from "./TaskStatus";


export type TaskDto = {
  title: string;
  description: string;
  priority: TaskPriority;
  deadline: Date;
  status: TaskStatus;
  estimated_hours: number;
};
