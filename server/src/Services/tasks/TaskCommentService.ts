import { ITaskCommentService } from "../../Domain/services/tasks/ITaskCommentService";
import {TaskCommentDto} from "../../Domain/DTOs/tasks/TaskCommentDto";
import {ITaskCommentRepository} from "../../Domain/repositories/tasks/ICommentRepository";
import {TaskComment} from "../../Domain/models/TaskComment";

export class TaskCommentService implements ITaskCommentService
{
    public constructor (
        private readonly commentRepo: ITaskCommentRepository
    ) {}

    async create(dto: TaskCommentDto): Promise<TaskCommentDto>
    {
        const comment = new TaskComment(0, dto.taskId, dto.userId, dto.content);
        const created = await this.commentRepo.create(comment);
        if (created.id === 0) return new TaskCommentDto();
        return new TaskCommentDto(created.id, created.taskId, created.userId, created.content);
    }

    async delete(dto: TaskCommentDto): Promise<boolean>
    {
        return this.commentRepo.delete(new TaskComment(dto.id, dto.taskId, dto.userId, dto.content));
    }


}