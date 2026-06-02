import { TaskCommentDto } from "../../DTOs/tasks/TaskCommentDto";
import { Result } from "../../types/Result";

export interface ITaskCommentService
{
    create(dto: TaskCommentDto): Promise<Result<TaskCommentDto>>;
    delete(taskId: number, commentId: number, userId: number): Promise<Result<boolean>>;
}