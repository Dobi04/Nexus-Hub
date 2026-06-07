import { ITaskCommentService } from "../../Domain/services/tasks/ITaskCommentService";
import {TaskCommentDto} from "../../Domain/DTOs/tasks/TaskCommentDto";
import {ITaskCommentRepository} from "../../Domain/repositories/tasks/ICommentRepository";
import {TaskComment} from "../../Domain/models/TaskComment";
import { Result } from "../../Domain/types/Result";
import { ServiceError } from "../../Domain/enums/ServiseError";
import { RepositoryError } from "../../Domain/enums/RepositoryError";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";

export class TaskCommentService implements ITaskCommentService
{
    public constructor (
        private readonly commentRepo: ITaskCommentRepository,
        private readonly userRepo: IUserRepository
    ) {}

    async create(dto: TaskCommentDto): Promise<Result<TaskCommentDto>>
    {
        const comment = new TaskComment(0, dto.taskId, dto.userId, dto.content);
        const created = await this.commentRepo.create(comment);
        if (created.isErr) return Result.err(created.getError() ?? ServiceError.FAILED_CREATE, created.getErrorMessage() || "Failed to post a comment!");
        const createdValue = created.getValue()!;

        const user = await this.userRepo.findById(createdValue.userId);

        return Result.ok(new TaskCommentDto(createdValue.id, createdValue.taskId, createdValue.userId, createdValue.content, user.username ,createdValue.updatedAt));
    }

    async delete(taskId: number, commentId: number, userId: number): Promise<Result<boolean>>
    {
        const comment = await this.commentRepo.getById(taskId, commentId);
        if (comment.isErr) return Result.err(comment.getError()??ServiceError.FAILED_GET, comment.getErrorMessage() || "Failed to get comment to remove!");
        if (comment.getValue()!.userId !== userId) return Result.err(ServiceError.ACCESS_DENIED, "You lack authority to remove this comment!");
        const deleted = await this.commentRepo.delete(taskId, commentId);
        if (deleted.isErr) return Result.err(deleted.getError() ?? ServiceError.FAILED_DELETE, deleted.getErrorMessage() || "Failed to remove comment!");
        return Result.ok(deleted.getValue()!);
    }


}