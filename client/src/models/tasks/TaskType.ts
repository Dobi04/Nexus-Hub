import { TaskPriority } from "./TaskPriority";
import { TaskStatus } from "./TaskStatus";


export type TaskDto = {
  task_id: number;
  proj_id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  deadline: Date;
  status: TaskStatus;
  estimated_hours: number;
};
