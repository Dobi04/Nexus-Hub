import {TaskComment} from "../../models/TaskComment";
import { Result } from "../../types/Result";

export interface ITaskCommentRepository
{
    getByTaskId(taskId: number): Promise<Result<TaskComment[]>>;
    getById(taskId: number, commentId: number): Promise<Result<TaskComment>>;
    create(comment: TaskComment): Promise<Result<TaskComment>>;
    delete(taskId: number, commentId: number): Promise<Result<boolean>>; // brisanje sopstvenog komentara
}