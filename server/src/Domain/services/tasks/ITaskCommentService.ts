import { TaskCommentDto } from "../../DTOs/tasks/TaskCommentDto";

export interface ITaskCommentService
{
    create(dto: TaskCommentDto): Promise<TaskCommentDto>;
    delete(taskId: number, commentId: number, userId: number): Promise<boolean>;
}