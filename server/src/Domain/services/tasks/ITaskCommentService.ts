import { TaskCommentDto } from "../../DTOs/tasks/TaskCommentDto";

export interface ITaskCommentService
{
    create(dto: TaskCommentDto): Promise<TaskCommentDto>;
    delete(dto: TaskCommentDto): Promise<boolean>;
}