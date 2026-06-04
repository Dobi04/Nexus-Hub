import { ITaskCommentService } from "../../Domain/services/tasks/ITaskCommentService";
import {TaskCommentDto} from "../../Domain/DTOs/tasks/TaskCommentDto";
import {ITaskCommentRepository} from "../../Domain/repositories/tasks/ICommentRepository";
import {TaskComment} from "../../Domain/models/TaskComment";
import { Result } from "../../Domain/types/Result";

export class TaskCommentService implements ITaskCommentService
{
    public constructor (
        private readonly commentRepo: ITaskCommentRepository
    ) {}

    async create(dto: TaskCommentDto): Promise<Result<TaskCommentDto>>
    {
        const comment = new TaskComment(0, dto.taskId, dto.userId, dto.content);
        const created = await this.commentRepo.create(comment);
        if (created.isErr) return Result.err(created.getError() ?? new Error("CREATE_TASK_COMMENT_DATABASE_ERROR"));
        const createdValue = created.getValue()!;
        return Result.ok(new TaskCommentDto(createdValue.id, createdValue.taskId, createdValue.userId, createdValue.content));
    }

    async delete(taskId: number, commentId: number, userId: number): Promise<Result<boolean>>
    {
        const comment = await this.commentRepo.getById(taskId, commentId);
        if (comment.isErr) return Result.err(new Error("COMMENT_NOT_FOUND"));
        if (comment.getValue()!.userId !== userId) return Result.err(new Error("UNAUTHORIZED_COMMENT_DELETION"));
        const deleted = await this.commentRepo.delete(taskId, commentId);
        if (deleted.isErr) return Result.err(deleted.getError() ?? new Error("DELETE_TASK_COMMENT_DATABASE_ERROR"));
        return Result.ok(deleted.getValue()!);
    }


}