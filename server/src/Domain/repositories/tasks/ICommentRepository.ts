import {TaskComment} from "../../models/TaskComment";

export interface ITaskCommentRepository
{
    getByTaskId(taskId: number): Promise<TaskComment[]>;
    getById(taskId: number, commentId: number): Promise<TaskComment>;
    create(comment: TaskComment): Promise<TaskComment>;
    delete(taskId: number, commentId: number): Promise<boolean>; // brisanje sopstvenog komentara
}